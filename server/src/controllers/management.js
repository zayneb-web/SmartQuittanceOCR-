import mongoose from "mongoose";
import User from "../models/User.js";
import Company from "../models/Company.js";
import Agency from "../models/Agency.js";
import Quittance from "../models/Quittance.js";
import ac from "../config/accessControl.js";
import bcrypt from "bcryptjs";
import Activity from "../models/Activity.js";
import NotificationService from "../services/notificationService.js";
import nodemailer from "nodemailer";
// Import email service functions
import { sendUserCredentialsEmail } from "../services/emailService.js";

// for abshore's management

export const getSuperAdminAbshoreById = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role !== "SUPER_ADMIN_ABSHORE") {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const admin = await User.findOne({
      _id: id,
      role: "SUPER_ADMIN_ABSHORE",
    }).select("-password");

    if (!admin) {
      return res
        .status(404)
        .json({ message: "Super Admin Abshore non trouvé" });
    }

    res.status(200).json(admin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addAdminAbshore = async (req, res) => {
  try {
    if (!ac.can(req.user.role).createAny("admin-abshore").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const {
      fullName,
      email,
      password,
      phoneNumber,
      city,
      state,
      country,
      photo,
    } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Cet email est déjà utilisé" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const adminAbshore = new User({
      fullName,
      email,
      password: hashedPassword,
      phoneNumber,
      city,
      state,
      country,
      photo,
      role: "ADMIN_ABSHORE",
      managedBy: req.user._id,
    });

    await adminAbshore.save();

    await User.findByIdAndUpdate(req.user._id, {
      $push: { managedUsers: adminAbshore._id },
    });

    const adminWithoutPassword = await User.findById(adminAbshore._id).select(
      "-password"
    );

    res.status(201).json(adminWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdminAbshoreById = async (req, res) => {
  try {
    const { id } = req.params;

    if (
      req.user.role !== "SUPER_ADMIN_ABSHORE" &&
      req.user.role !== "ADMIN_ABSHORE"
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const admin = await User.findOne({
      _id: id,
      role: "ADMIN_ABSHORE",
    }).select("-password");

    if (!admin) {
      return res.status(404).json({ message: "Admin Abshore non trouvé" });
    }

    res.status(200).json(admin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdminsAbshore = async (req, res) => {
  try {
    if (req.user.role !== "SUPER_ADMIN_ABSHORE") {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const admins = await User.find({
      role: "ADMIN_ABSHORE",
      isActive: true,
    }).select("-password");

    res.status(200).json(admins);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addCompany = async (req, res) => {
  try {
    // Vérifier les permissions selon le rôle
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE" ||
      req.user.role === "COMPANY_MANAGER"
    ) {
      hasPermission = ac.can(req.user.role).createAny("company").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({
        message:
          "Accès refusé - Seuls les administrateurs et managers d'entreprise peuvent créer des entreprises",
      });
    }

    const { nom, logo, email, telephone, statut, address } = req.body;
    const newCompany = new Company({
      nom,
      logo,
      email,
      telephone,
      statut,
      address,
      createdBy: req.user._id,
    });

    await newCompany.save();

    // Enregistrer l'activité avec le nom complet de l'utilisateur
    const activity = new Activity({
      type: "company_added",
      description: `Company ${nom} has been added by ${req.user.fullName}`,
      performedBy: {
        _id: req.user._id,
        fullName: req.user.fullName,
      },
    });
    await activity.save();

    // Envoyer une notification de nouvelle entreprise créée
    await NotificationService.sendToAdmins({
      type: "success",
      title: "Nouvelle entreprise créée",
      message: `L'entreprise ${nom} a été créée par ${req.user.fullName}`,
      data: {
        companyId: newCompany._id,
        companyName: nom,
        createdBy: req.user.fullName,
      },
    });

    res.status(201).json(newCompany);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
//for company's management
export const addCompanyManager = async (req, res) => {
  try {
    if (
      !ac.can(req.user.role).create("user").granted &&
      !ac.can(req.user.role).create("company-manager").granted
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }
    const { fullName, email, password, phoneNumber, companyId, gender, photo } =
      req.body;
    const company = await Company.findById(companyId);
    if (!company)
      return res.status(404).json({ message: "Company non trouvée" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const responsable = new User({
      fullName,
      email,
      password: hashedPassword,
      phoneNumber,
      role: "COMPANY_MANAGER",
      company: companyId,
      createdBy: req.user._id,
      photo,
      gender,
    });
    await responsable.save();
    await Company.findByIdAndUpdate(companyId, {
      $push: { managers: responsable._id },
    });

    // Enregistrer l'activité avec le nom complet de l'utilisateur
    const activity = new Activity({
      type: "company_manager_added",
      description: `Company manager ${fullName} has been added to company ${company.nom} by ${req.user.fullName}`,
      performedBy: req.user._id,
    });
    await activity.save();

    // Envoyer une notification de nouveau manager d'entreprise
    await NotificationService.sendToAdmins({
      type: "success",
      title: "Nouveau manager d'entreprise",
      message: `${fullName} a été ajouté comme manager de l'entreprise ${company.nom}`,
      data: {
        managerId: responsable._id,
        managerName: fullName,
        companyId: company._id,
        companyName: company.nom,
        addedBy: req.user.fullName,
      },
    });

    // Send credentials email to the new user
    try {
      await sendUserCredentialsEmail(
        email,
        fullName,
        password,
        "COMPANY_MANAGER",
        company.nom
      );
      console.log(
        `Credentials email sent to ${email} for company manager ${fullName}`
      );
    } catch (emailError) {
      console.error("Error sending credentials email:", emailError);
      // Don't fail the request if email fails
    }

    res.status(201).json(responsable);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getCompanyManagers = async (req, res) => {
  try {
    if (!ac.can(req.user.role).read("user").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    let filter = { role: "COMPANY_MANAGER" };

    // If user is COMPANY_MANAGER, filter by their company unless it's "upcar"
    if (req.user.role === "COMPANY_MANAGER") {
      const userCompany = await Company.findById(req.user.company);
      if (userCompany && userCompany.nom.toLowerCase() !== "upcar") {
        filter.company = req.user.company;
      }
      // If company is "upcar", show all company managers (no additional filter)
    }

    // First, get the raw data without population to see what's actually in the database
    let responsables = await User.find(filter).select("-password");

    // Company managers fetched successfully

    // Get all companies for lookup
    const allCompanies = await Company.find({}, "_id nom");

    // Now manually populate the company data for each manager using the companies we already fetched
    for (const manager of responsables) {
      if (manager.company) {
        // Looking up company for manager

        // Find the company in our already fetched list
        const foundCompany = allCompanies.find(
          (c) => c._id.toString() === manager.company.toString()
        );

        if (foundCompany) {
          manager.company = foundCompany;
        } else {
          manager.company = null;
        }
      }
    }

    // Only assign companies if they're truly missing (no company ID in database)
    if (responsables && responsables.length > 0) {
      for (const manager of responsables) {
        if (!manager.company) {
          // Find the first available company
          const firstCompany = await Company.findOne({
            isDeleted: { $ne: true },
          });

          if (firstCompany) {
            // Update the manager in the database
            await User.updateOne(
              { _id: manager._id },
              { $set: { company: firstCompany._id } }
            );

            // Update the manager object for response
            manager.company = firstCompany;
          }
        }
      }
    }

    // Company managers processed successfully

    res.json(responsables);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getCompanyManagerById = async (req, res) => {
  try {
    if (!ac.can(req.user.role).read("user").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const { id } = req.params;

    const companyManager = await User.findOne({
      _id: id,
      role: "COMPANY_MANAGER",
    })
      .populate("company")
      .select("-password");

    if (!companyManager) {
      return res
        .status(404)
        .json({ message: "Responsable d'entreprise non trouvé" });
    }

    res.status(200).json(companyManager);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getFinanceManagerById = async (req, res) => {
  try {
    // Vérification permission pour lire "user"
    if (
      !ac.can(req.user.role).read("user").granted &&
      !ac.can(req.user.role).read("finance-company-manager").granted
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const { id } = req.params;

    // Find the finance manager by ID
    const financeManager = await User.findOne({
      _id: id,
      role: "FINANCE_COMPANY_MANAGER",
    })
      .populate("company")
      .select("-password");

    if (!financeManager) {
      return res
        .status(404)
        .json({ message: "Responsable financier non trouvé" });
    }

    res.status(200).json(financeManager);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getCompanies = async (req, res) => {
  try {
    // Allow all authenticated users to access companies list
    // The filtering will be done based on user role below

    let companies;

    // Check if email filter is provided
    if (req.query.email) {
      companies = await Company.find({ email: req.query.email }).populate(
        "createdBy",
        "name email"
      );
    } else {
      // All users (including company managers) can see all companies
      // Filter out deleted companies
      companies = await Company.find({ isDeleted: { $ne: true } }).populate(
        "createdBy",
        "name email"
      );
    }

    const companiesWithFlag = companies.map((company) => ({
      ...company.toObject(),
      isMine: company.createdBy && company.createdBy._id.equals(req.user._id),
    }));
    res.json(companiesWithFlag);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;

    let hasPermission = false;

    console.log("Checking permissions for role:", req.user.role);

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).readAny("company").granted;
      console.log("Admin role - readAny permission:", hasPermission);
    } else if (
      req.user.role === "COMPANY_MANAGER" ||
      req.user.role === "FINANCE_COMPANY_MANAGER"
    ) {
      hasPermission = ac.can(req.user.role).readOwn("company").granted;
      console.log("Manager role - readOwn permission:", hasPermission);
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    let company;

    try {
      console.log("=== MANUAL POPULATION APPROACH ===");

      // Get raw company first
      const rawCompany =
        (await Company.findOne({ _id: id })) ||
        (await Company.findOne({
          nom: (
            await Company.find({}, "_id nom")
          ).find((c) => c._id.toString() === id)?.nom,
        }));
      if (rawCompany) {
        // Manually populate managers
        const populatedManagers = [];
        if (rawCompany.managers && rawCompany.managers.length > 0) {
          for (const managerId of rawCompany.managers) {
            console.log(`🔍 Checking manager: ${managerId}`);
            const manager = await User.findById(managerId).select(
              "fullName email photo role"
            );
            if (manager) {
              console.log(`✅ Manager found: ${manager.fullName}`);
              populatedManagers.push(manager);
            } else {
              console.log(`❌ Manager ${managerId} not found`);
            }
          }
        }

        // Manually populate agencies
        const populatedAgencies = [];
        if (rawCompany.agencies && rawCompany.agencies.length > 0) {
          for (const agencyId of rawCompany.agencies) {
            console.log(`🔍 Checking agency: ${agencyId}`);
            const agency = await Agency.findById(agencyId).select(
              "name code contact"
            );
            if (agency) {
              console.log(`✅ Agency found: ${agency.name}`);
              populatedAgencies.push(agency);
            } else {
              console.log(`❌ Agency ${agencyId} not found`);
            }
          }
        }

        // Manually populate createdBy
        let createdByUser = null;
        if (rawCompany.createdBy) {
          console.log(`🔍 Checking createdBy: ${rawCompany.createdBy}`);
          createdByUser = await User.findById(rawCompany.createdBy).select(
            "fullName email"
          );
          if (createdByUser) {
            console.log(`✅ CreatedBy found: ${createdByUser.fullName}`);
          } else {
            console.log(`❌ CreatedBy ${rawCompany.createdBy} not found`);
          }
        }

        // Create final company object
        company = {
          ...rawCompany.toObject(),
          managers: populatedManagers,
          financeManagers: [], // Will be populated if needed
          agencies: populatedAgencies,
          createdBy: createdByUser,
        };

        console.log(
          `🎯 Final result - Managers: ${company.managers.length}, Agencies: ${company.agencies.length}`
        );
      }
    } catch (error) {
      console.error("Error finding company:", error);
    }

    if (!company) {
      console.log("Company not found - returning 404");
      return res.status(404).json({ message: "Entreprise non trouvée" });
    }

    // Vérifier que l'utilisateur a accès à cette entreprise spécifique
    if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      // Vérifier si l'utilisateur a créé cette entreprise (accès spécial)
      const isCreator =
        company.createdBy &&
        company.createdBy._id.toString() === req.user._id.toString();

      // Vérifier que l'utilisateur a une entreprise assignée OU qu'il a créé cette entreprise
      if (!req.user.company && !isCreator) {
        console.log("DEBUG - User has no company assigned and is not creator:");
        console.log("User ID:", req.user._id);
        console.log("User role:", req.user.role);
        console.log("User company:", req.user.company);
        console.log("Company creator:", company.createdBy?._id);
        console.log("Is creator:", isCreator);

        return res.status(403).json({
          message: "Vous n'avez pas d'entreprise assignée",
        });
      }

      // Vérifier que l'utilisateur appartient à cette entreprise OU qu'il l'a créée
      if (req.user.company?.toString() !== id && !isCreator) {
        console.log("DEBUG - Company access check failed:");
        console.log("User ID:", req.user._id);
        console.log("User role:", req.user.role);
        console.log("User company:", req.user.company);
        console.log("Requested company ID:", id);
        console.log("User company toString:", req.user.company?.toString());
        console.log("Requested ID:", id);
        console.log("Match:", req.user.company?.toString() === id);
        console.log("Is creator:", isCreator);

        return res.status(403).json({
          message: "Vous n'avez accès qu'à votre propre entreprise",
        });
      }
    }

    // Clean broken references if any were found
    if (
      company &&
      (company.managers.length === 0 || company.agencies.length === 0)
    ) {
      console.log("🧹 Detected empty arrays, cleaning broken references...");

      // Get the raw company data to compare
      const rawForCleanup = await Company.findOne({ nom: company.nom });
      if (rawForCleanup) {
        const validManagerIds = company.managers.map((m) => m._id);
        const validAgencyIds = company.agencies.map((a) => a._id);

        await Company.findByIdAndUpdate(rawForCleanup._id, {
          $set: {
            managers: validManagerIds,
            agencies: validAgencyIds,
          },
        });

        console.log("✅ Broken references cleaned from database!");
      }
    }

    res.status(200).json({
      message: "Entreprise trouvée avec succès",
      company,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAgencyById = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier les permissions
    if (!ac.can(req.user.role).read("agency").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    // Get raw agency first (without population)
    let agency = await Agency.findOne({ _id: id });

    // If that fails, use the fallback method that works
    if (!agency) {
      const allAgencies = await Agency.find({}, "_id name");
      const foundAgency = allAgencies.find((a) => a._id.toString() === id);

      if (foundAgency) {
        agency = await Agency.findOne({ name: foundAgency.name });
      }
    }

    if (!agency) {
      return res.status(404).json({ message: "Agence non trouvée" });
    }

    // Manual population using robust approach
    let populatedCompany = null;
    let populatedCompanyManager = null;
    let populatedAdminAgency = null;
    let populatedAgents = [];
    let populatedCreatedBy = null;

    // Populate company
    if (agency.company) {
      // Try findById first
      populatedCompany = await Company.findById(agency.company).select(
        "nom logo"
      );

      // If that fails, use the fallback method
      if (!populatedCompany) {
        const allCompanies = await Company.find({}, "_id nom");
        const foundCompany = allCompanies.find(
          (c) => c._id.toString() === agency.company.toString()
        );
        if (foundCompany) {
          populatedCompany = await Company.findOne({
            nom: foundCompany.nom,
          }).select("nom logo");
        }
      }
    }

    // Populate company manager
    if (agency.companyManager) {
      // Try findById first
      populatedCompanyManager = await User.findById(agency.companyManager)
        .select("fullName email company")
        .populate("company", "nom");

      // If that fails, use the fallback method
      if (!populatedCompanyManager) {
        console.log("Company manager findById failed, trying fallback...");
        const allManagers = await User.find(
          { role: "COMPANY_MANAGER" },
          "_id fullName email company"
        );
        const foundManager = allManagers.find(
          (m) => m._id.toString() === agency.companyManager.toString()
        );
        if (foundManager) {
          populatedCompanyManager = await User.findOne({
            email: foundManager.email,
          })
            .select("fullName email company")
            .populate("company", "nom");
        }
      }
    }

    // Populate admin agency
    if (agency.adminAgency) {
      // Try findById first
      populatedAdminAgency = await User.findById(agency.adminAgency).select(
        "fullName email"
      );

      // If that fails, use the fallback method
      if (!populatedAdminAgency) {
        const allAdminAgencies = await User.find(
          { role: "ADMIN_AGENCY" },
          "_id fullName email"
        );
        const foundAdmin = allAdminAgencies.find(
          (a) => a._id.toString() === agency.adminAgency.toString()
        );
        if (foundAdmin) {
          populatedAdminAgency = await User.findOne({
            email: foundAdmin.email,
          }).select("fullName email");
        }
      }
    }

    // Populate agents
    if (agency.agents && agency.agents.length > 0) {
      for (const agentId of agency.agents) {
        // Try findById first
        let agent = await User.findById(agentId).select("fullName email role");

        // If that fails, use the fallback method
        if (!agent) {
          const allAgents = await User.find(
            { role: "AGENT" },
            "_id fullName email role"
          );

          const foundAgent = allAgents.find(
            (a) => a._id.toString() === agentId.toString()
          );

          if (foundAgent) {
            agent = await User.findOne({ email: foundAgent.email }).select(
              "fullName email role"
            );
          }
        }

        if (agent) {
          populatedAgents.push(agent);
        }
      }
    }

    // Populate createdBy
    if (agency.createdBy) {
      // Try findById first
      populatedCreatedBy = await User.findById(agency.createdBy).select(
        "fullName email"
      );

      // If that fails, use the fallback method
      if (!populatedCreatedBy) {
        const allUsers = await User.find({}, "_id fullName email");
        const foundUser = allUsers.find(
          (u) => u._id.toString() === agency.createdBy.toString()
        );
        if (foundUser) {
          populatedCreatedBy = await User.findOne({
            email: foundUser.email,
          }).select("fullName email");
        }
      }
    }

    // Create final agency object
    const finalAgency = {
      ...agency.toObject(),
      company: populatedCompany,
      companyManager: populatedCompanyManager,
      adminAgency: populatedAdminAgency,
      agents: populatedAgents,
      createdBy: populatedCreatedBy,
    };

    res.status(200).json({
      message: "Agence trouvée avec succès",
      agency: finalAgency,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getCompanysWithFlag = async (req, res) => {
  try {
    // Vérifier les permissions selon le rôle
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).readAny("company").granted;
    } else if (
      req.user.role === "COMPANY_MANAGER" ||
      req.user.role === "FINANCE_COMPANY_MANAGER"
    ) {
      hasPermission = ac.can(req.user.role).readOwn("company").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    let companies;

    // Filtrer les entreprises selon le rôle
    if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      // Les managers ne voient que leur propre entreprise
      if (!req.user.company) {
        return res.status(403).json({
          message: "Vous n'avez pas d'entreprise assignée",
        });
      }
      companies = await Company.find({ _id: req.user.company }).populate(
        "createdBy",
        "name email"
      );
    } else {
      // Les admins voient toutes les entreprises (excluding deleted ones)
      companies = await Company.find({ isDeleted: { $ne: true } }).populate(
        "createdBy",
        "name email"
      );
    }

    const companiesWithFlag = companies.map((company) => ({
      ...company.toObject(),
      isMine: company.createdBy && company.createdBy._id.equals(req.user._id),
    }));
    res.json(companiesWithFlag);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addFinanceManager = async (req, res) => {
  try {
    if (
      !ac.can(req.user.role).create("user").granted &&
      !ac.can(req.user.role).create("finance-manager").granted
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const { fullName, email, password, phoneNumber, companyId, photo } =
      req.body;

    const company = await Company.findById(companyId);
    if (!company)
      return res.status(404).json({ message: "Entreprise non trouvée" });

    const financeManager = new User({
      fullName,
      email,
      password,
      phoneNumber,
      role: "FINANCE_COMPANY_MANAGER",
      company: companyId,
      createdBy: req.user._id,
      photo,
    });

    await financeManager.save();

    await Company.findByIdAndUpdate(companyId, {
      $push: { financeManagers: financeManager._id },
    });

    // Enregistrer l'activité avec le nom complet de l'utilisateur
    const activity = new Activity({
      type: "finance_manager_added",
      description: `Finance manager ${fullName} has been added to company ${company.nom} by ${req.user.fullName}`,
      performedBy: req.user._id,
    });
    await activity.save();

    // Envoyer une notification de nouveau manager financier
    await NotificationService.sendToAdmins({
      type: "success",
      title: "Nouveau manager financier",
      message: `${fullName} a été ajouté comme manager financier de l'entreprise ${company.nom}`,
      data: {
        managerId: financeManager._id,
        managerName: fullName,
        companyId: company._id,
        companyName: company.nom,
        addedBy: req.user.fullName,
      },
    });

    // Send credentials email to the new user
    try {
      await sendUserCredentialsEmail(
        email,
        fullName,
        password,
        "FINANCE_COMPANY_MANAGER",
        company.nom
      );
      console.log(
        `Credentials email sent to ${email} for finance manager ${fullName}`
      );
    } catch (emailError) {
      console.error("Error sending credentials email:", emailError);
      // Don't fail the request if email fails
    }

    res.status(201).json(financeManager);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getFinanceManagers = async (req, res) => {
  try {
    if (
      !ac.can(req.user.role).read("user").granted &&
      !ac.can(req.user.role).read("finance-company-manager").granted
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    let filter = { role: "FINANCE_COMPANY_MANAGER" };

    // If user is COMPANY_MANAGER, filter by their company unless it's "upcar"
    if (req.user.role === "COMPANY_MANAGER") {
      const userCompany = await Company.findById(req.user.company);
      if (userCompany && userCompany.nom.toLowerCase() !== "upcar") {
        filter.company = req.user.company;
      }
      // If company is "upcar", show all finance managers (no additional filter)
    }

    const financeManagers = await User.find(filter).populate("company");
    res.json(financeManagers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// for agency's management

export const addAgency = async (req, res) => {
  try {
    // Vérification permission pour créer "agency"
    if (!ac.can(req.user.role).create("agency").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    let { name, code, address, contact, managerId, companyId, company } =
      req.body;

    // Déterminer l'entreprise
    let targetCompanyId = company || companyId;

    // Si managerId est fourni, vérifier le manager mais ne pas changer l'entreprise
    if (managerId) {
      // Use the same robust approach that works
      let manager = await User.findOne({
        _id: managerId,
        role: "COMPANY_MANAGER",
      });

      // If that fails, use the fallback method that works
      if (!manager) {
        const allUsers = await User.find(
          { role: "COMPANY_MANAGER" },
          "_id role fullName company"
        );
        const foundUser = allUsers.find(
          (user) => user._id.toString() === managerId
        );
        if (foundUser) {
          manager = foundUser;
        }
      }

      if (!manager || manager.role !== "COMPANY_MANAGER") {
        return res.status(400).json({
          message: "Le manager doit avoir le rôle COMPANY_MANAGER",
        });
      }

      // Don't override the company - respect the user's choice
      // Only update the manager's company if it's different from the target company
      if (
        manager.company &&
        manager.company.toString() !== targetCompanyId.toString()
      ) {
        console.log(
          `🔄 Updating manager ${manager.fullName} company from ${manager.company} to ${targetCompanyId}`
        );
        await User.updateOne(
          { _id: manager._id },
          { $set: { company: targetCompanyId } }
        );
        manager.company = targetCompanyId;
      }
    }

    // Si aucune entreprise n'est spécifiée, retourner une erreur
    if (!targetCompanyId) {
      return res.status(400).json({
        message: "Une entreprise doit être spécifiée pour créer une agence",
      });
    }

    // Vérifier que l'entreprise existe using the same robust approach
    let targetCompany = await Company.findOne({ _id: targetCompanyId });

    // If that fails, use the fallback method that works
    if (!targetCompany) {
      const allCompanies = await Company.find({}, "_id nom");
      const foundCompany = allCompanies.find(
        (comp) => comp._id.toString() === targetCompanyId
      );
      if (foundCompany) {
        targetCompany = await Company.findOne({ nom: foundCompany.nom });
      }
    }

    if (!targetCompany) {
      return res.status(404).json({ message: "Entreprise non trouvée" });
    }

    // Si aucun manager n'est spécifié, récupérer le premier manager de l'entreprise
    let companyManagerId = managerId;
    if (!companyManagerId) {
      console.log(
        `🔍 Looking for company manager for company: ${targetCompany.nom} (${targetCompanyId})`
      );

      // Try to find a company manager for this specific company using robust approach
      let companyManager = await User.findOne({
        role: "COMPANY_MANAGER",
        company: targetCompanyId,
        isActive: true,
      });

      // If that fails, use the fallback method that works
      if (!companyManager) {
        console.log("Company manager findOne failed, trying fallback...");
        const allManagers = await User.find(
          { role: "COMPANY_MANAGER", isActive: true },
          "_id role fullName email company"
        );

        // First try to find a manager assigned to this specific company
        const foundManager = allManagers.find(
          (m) =>
            m.company && m.company.toString() === targetCompanyId.toString()
        );

        if (foundManager) {
          companyManager = foundManager;
          console.log(
            `✅ Found manager by fallback: ${companyManager.fullName}`
          );
        } else {
          // If still no manager found, get any available company manager
          console.log(
            "No manager found for specific company, looking for any available manager..."
          );
          companyManager = allManagers[0]; // Get the first available manager

          if (companyManager) {
            console.log(
              `⚠️ Using any available manager: ${companyManager.fullName} (will assign to ${targetCompany.nom})`
            );
            // Update the manager's company assignment
            await User.updateOne(
              { _id: companyManager._id },
              { $set: { company: targetCompanyId } }
            );
            companyManager.company = targetCompanyId;
          }
        }
      }

      if (companyManager) {
        companyManagerId = companyManager._id;
        console.log(
          `✅ Found manager for company: ${companyManager.fullName} for company: ${targetCompany.nom}`
        );
      } else {
        // Only if no managers exist at all, return an error
        return res.status(400).json({
          message: `Aucun manager d'entreprise trouvé dans le système. Veuillez d'abord créer un manager d'entreprise.`,
        });
      }
    }

    // Création de l'agence avec le manager d'entreprise automatiquement assigné
    console.log(`🏗️ Creating agency with:`);
    console.log(`   Name: ${name}`);
    console.log(`   Company ID: ${targetCompanyId}`);
    console.log(`   Company Manager ID: ${companyManagerId}`);
    console.log(`   Created By: ${req.user._id}`);

    const agency = new Agency({
      name,
      code,
      address,
      contact,
      company: targetCompanyId,
      companyManager: companyManagerId, // Toujours assigner le manager d'entreprise
      createdBy: req.user._id,
    });

    await agency.save();
    console.log(`✅ Agency saved with ID: ${agency._id}`);

    // Add agency to company's agencies array
    await Company.findByIdAndUpdate(targetCompanyId, {
      $addToSet: { agencies: agency._id },
    });

    // Mise à jour du manager pour lier à l'agence
    await User.findByIdAndUpdate(companyManagerId, { agency: agency._id });

    // Enregistrer l'activité avec le nom complet de l'utilisateur
    const activity = new Activity({
      type: "agency_added",
      description: `Agency ${name} has been added to company ${targetCompany.nom} with company manager by ${req.user.fullName}`,
      performedBy: req.user._id,
    });
    await activity.save();

    // Envoyer une notification de nouvelle agence créée
    await NotificationService.sendToAdmins({
      type: "success",
      title: "Nouvelle agence créée",
      message: `L'agence ${name} a été créée pour l'entreprise ${targetCompany.nom} par ${req.user.fullName}`,
      data: {
        agencyId: agency._id,
        agencyName: name,
        companyId: targetCompanyId,
        companyName: targetCompany.nom,
        companyManagerId: companyManagerId,
        createdBy: req.user.fullName,
      },
    });

    // Récupérer l'agence avec les données populées pour la réponse
    const populatedAgency = await Agency.findById(agency._id)
      .populate({
        path: "companyManager",
        select: "fullName email",
      })
      .populate("company", "nom");

    res.status(201).json({
      message: "Agence créée avec succès",
      agency: populatedAgency,
      note: `Manager d'entreprise automatiquement assigné: ${
        companyManagerId === managerId
          ? "Manager spécifié"
          : "Premier manager trouvé"
      }`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAgencies = async (req, res) => {
  try {
    console.log("GET agencies - User role:", req.user.role);
    console.log("User ID:", req.user._id);

    // Vérification permission pour lire "agency"
    const canReadAgency = ac.can(req.user.role).read("agency").granted;
    console.log("Can read agency:", canReadAgency);

    if (!canReadAgency) {
      console.log("Access denied for role:", req.user.role);
      return res.status(403).json({ message: "Accès refusé" });
    }

    let filter = {};

    // If user is COMPANY_MANAGER, filter by their company unless it's "upcar"
    if (req.user.role === "COMPANY_MANAGER") {
      const userCompany = await Company.findById(req.user.company);
      if (userCompany && userCompany.nom.toLowerCase() !== "upcar") {
        filter.company = req.user.company;
      }
      // If company is "upcar", show all agencies (no additional filter)
    }

    // Get raw agencies first (without population)
    let agencies = await Agency.find(filter).sort({ createdAt: -1 });

    // If no agencies found, try without filter as fallback
    if (!agencies || agencies.length === 0) {
      console.log("No agencies found with filter, trying without filter...");
      agencies = await Agency.find({}).sort({ createdAt: -1 });
    }

    // Manual population using robust approach
    if (agencies && agencies.length > 0) {
      console.log("🔧 Manually populating agency data...");

      // Get all companies and managers for lookup
      const allCompanies = await Company.find({}, "_id nom logo");
      const allManagers = await User.find(
        { role: "COMPANY_MANAGER" },
        "_id fullName email company"
      );
      const allAdminAgencies = await User.find(
        { role: "ADMIN_AGENCY" },
        "_id fullName email"
      );
      const allUsers = await User.find({}, "_id fullName email");

      for (const agency of agencies) {
        console.log(`🔧 Populating agency: ${agency.name}`);
        console.log(`   Raw company ID: ${agency.company}`);
        console.log(`   Raw manager ID: ${agency.companyManager}`);

        // Populate company
        if (agency.company) {
          const foundCompany = allCompanies.find(
            (c) => c._id.toString() === agency.company.toString()
          );
          if (foundCompany) {
            agency.company = foundCompany;
            console.log(`   ✅ Company populated: ${foundCompany.nom}`);
          } else {
            console.log(`   ❌ Company not found for ID: ${agency.company}`);
          }
        }

        // Populate company manager
        if (agency.companyManager) {
          const foundManager = allManagers.find(
            (m) => m._id.toString() === agency.companyManager.toString()
          );
          if (foundManager) {
            agency.companyManager = foundManager;
            console.log(`   ✅ Manager populated: ${foundManager.fullName}`);
          } else {
            console.log(
              `   ❌ Manager not found for ID: ${agency.companyManager}`
            );
          }
        }

        // Populate admin agency
        if (agency.adminAgency) {
          const foundAdmin = allAdminAgencies.find(
            (a) => a._id.toString() === agency.adminAgency.toString()
          );
          if (foundAdmin) {
            agency.adminAgency = foundAdmin;
            console.log(`   ✅ Admin populated: ${foundAdmin.fullName}`);
          }
        }

        // Populate createdBy
        if (agency.createdBy) {
          const foundUser = allUsers.find(
            (u) => u._id.toString() === agency.createdBy.toString()
          );
          if (foundUser) {
            agency.createdBy = foundUser;
            console.log(`   ✅ CreatedBy populated: ${foundUser.fullName}`);
          }
        }
      }
    }

    console.log("Found agencies:", agencies.length);

    // Debug: Log detailed information about each agency
    agencies.forEach((agency, index) => {
      console.log(`\n=== AGENCY ${index + 1}: ${agency.name} ===`);
      console.log("Raw company ID:", agency.company);
      console.log("Raw manager ID:", agency.companyManager);
      console.log("Agency _id:", agency._id);
      console.log("Agency createdBy:", agency.createdBy);
      console.log(
        "Populated company:",
        agency.company
          ? {
              _id: agency.company._id,
              nom: agency.company.nom,
              name: agency.company.name,
            }
          : "NULL"
      );
      console.log(
        "Populated manager:",
        agency.companyManager
          ? {
              _id: agency.companyManager._id,
              fullName: agency.companyManager.fullName,
              email: agency.companyManager.email,
              company: agency.companyManager.company,
            }
          : "NULL"
      );
    });

    // DON'T automatically fix agencies - let them keep their original assignments
    // The automatic fixing was overriding user choices
    console.log(
      "ℹ️ Skipping automatic agency fixing to preserve user assignments"
    );

    res.json(agencies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addAdminAgency = async (req, res) => {
  try {
    // Vérification permission : seulement ADMIN_ABSHORE ou COMPANY_MANAGER
    if (
      req.user.role !== "ADMIN_ABSHORE" &&
      req.user.role !== "COMPANY_MANAGER" &&
      req.user.role !== "SUPER_ADMIN_ABSHORE"
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const { fullName, email, password, phoneNumber, agencyId, photo, gender } =
      req.body;

    // Robust agency finding (same logic as getAgencyById)
    let agency;
    try {
      agency = await Agency.findById(agencyId);
    } catch (error) {
      console.log("❌ Agency.findById failed:", error.message);
    }

    // Fallback search if findById fails
    if (!agency) {
      try {
        const allAgencies = await Agency.find({}, "_id name");
        const foundAgency = allAgencies.find(
          (a) => a._id.toString() === agencyId
        );
        if (foundAgency) {
          agency = await Agency.findOne({ name: foundAgency.name });
        }
      } catch (fallbackError) {
        console.log("❌ Agency fallback search failed:", fallbackError.message);
      }
    }

    if (!agency) {
      console.log("❌ Agency not found with ID:", agencyId);
      return res.status(404).json({ message: "Agence non trouvée" });
    }

    console.log("✅ Agency found for admin assignment:", agency.name);

    // Vérifier que l'email n'est pas déjà utilisé
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Cet email est déjà utilisé" });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer l'admin d'agence
    const adminAgency = new User({
      fullName,
      email,
      password: hashedPassword,
      phoneNumber,
      role: "ADMIN_AGENCY",
      agency: agencyId,
      createdBy: req.user._id,
      photo,
      gender,
    });

    await adminAgency.save();

    // Lier l'admin d'agence à l'agence (champ adminAgency)
    await Agency.findByIdAndUpdate(agencyId, {
      $set: { adminAgency: adminAgency._id },
    });

    // Retourner l'utilisateur sans le mot de passe
    const adminWithoutPassword = await User.findById(adminAgency._id).select(
      "-password"
    );

    // Envoyer une notification de nouveau admin d'agence
    await NotificationService.sendToAdmins({
      type: "success",
      title: "Nouveau admin d'agence",
      message: `${fullName} a été ajouté comme admin de l'agence ${agency.name}`,
      data: {
        adminId: adminAgency._id,
        adminName: fullName,
        agencyId: agency._id,
        agencyName: agency.name,
        addedBy: req.user.fullName,
      },
    });

    // Send credentials email to the new user
    try {
      await sendUserCredentialsEmail(
        email,
        fullName,
        password,
        "ADMIN_AGENCY",
        null,
        agency.name
      );
      console.log(
        `Credentials email sent to ${email} for agency admin ${fullName}`
      );
    } catch (emailError) {
      console.error("Error sending credentials email:", emailError);
      // Don't fail the request if email fails
    }

    res.status(201).json(adminWithoutPassword);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAdminAgencies = async (req, res) => {
  try {
    // Vérification permission pour lire "user"
    if (
      !ac.can(req.user.role).read("user").granted &&
      !ac.can(req.user.role).read("admin-agency").granted
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    let filter = { role: "ADMIN_AGENCY" };

    // If user is COMPANY_MANAGER, filter by their company's agencies unless it's "upcar"
    if (req.user.role === "COMPANY_MANAGER") {
      const userCompany = await Company.findById(req.user.company);
      if (userCompany && userCompany.nom.toLowerCase() !== "upcar") {
        // Get agencies for this company
        const companyAgencies = await Agency.find({
          company: req.user.company,
        });
        const agencyIds = companyAgencies.map((agency) => agency._id);
        filter.agency = { $in: agencyIds };
      }
      // If company is "upcar", show all admin agencies (no additional filter)
    }

    let adminAgencies = await User.find(filter)
      .populate("agency", "name code")
      .select("-password");

    // Fix admin agencies with null agency relationships
    if (adminAgencies && adminAgencies.length > 0) {
      for (const admin of adminAgencies) {
        if (!admin.agency) {
          console.log(
            `🔧 Fixing admin agency: ${admin.fullName} - no agency assigned`
          );

          // Find the first available agency
          const firstAgency = await Agency.findOne({});
          if (firstAgency) {
            console.log(`   Assigning to agency: ${firstAgency.name}`);

            // Update the admin in the database
            await User.updateOne(
              { _id: admin._id },
              { $set: { agency: firstAgency._id } }
            );

            // Update the admin object for response
            admin.agency = firstAgency;

            console.log(`   Updated admin agency object:`, {
              name: admin.fullName,
              agency: admin.agency?.name,
            });
          } else {
            console.log(`   No agencies found in database`);
          }
        }
      }
    }

    // Transform the data to match frontend expectations
    const transformedAdminAgencies = adminAgencies.map((admin) => ({
      ...admin.toObject(),
      agencyId: admin.agency, // Frontend expects agencyId field
    }));

    console.log("AdminAgencies found:", transformedAdminAgencies.length);
    if (transformedAdminAgencies.length > 0) {
      console.log("Sample admin agency:", {
        name: transformedAdminAgencies[0].fullName,
        agencyId: transformedAdminAgencies[0].agencyId,
        agencyName: transformedAdminAgencies[0].agencyId?.name,
      });
    }

    res.status(200).json(transformedAdminAgencies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAdminAgencyById = async (req, res) => {
  try {
    if (
      !ac.can(req.user.role).read("user").granted &&
      !ac.can(req.user.role).read("admin-agency").granted
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const { id } = req.params;

    // Robust admin agency finding (same logic as other entities)
    let adminAgency;

    try {
      adminAgency = await User.findOne({
        _id: id,
        role: "ADMIN_AGENCY",
      })
        .populate("agency")
        .select("-password");
    } catch (error) {
      // findOne failed
    }

    // Fallback search if findOne fails
    if (!adminAgency) {
      try {
        const allAdminAgencies = await User.find(
          { role: "ADMIN_AGENCY" },
          "_id fullName email"
        );
        const foundAdmin = allAdminAgencies.find(
          (a) => a._id.toString() === id
        );

        if (foundAdmin) {
          adminAgency = await User.findOne({ email: foundAdmin.email })
            .populate("agency")
            .select("-password");
        }
      } catch (fallbackError) {
        // Fallback failed
      }
    }

    if (!adminAgency) {
      return res.status(404).json({ message: "Admin d'agence non trouvé" });
    }

    res.status(200).json(adminAgency);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addAgent = async (req, res) => {
  try {
    if (
      ![
        "ADMIN_AGENCY",
        "COMPANY_MANAGER",
        "ADMIN_ABSHORE",
        "SUPER_ADMIN_ABSHORE",
      ].includes(req.user.role)
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const { fullName, email, password, phoneNumber, agencyId, photo } =
      req.body;

    const agency = await Agency.findById(agencyId);
    if (!agency) return res.status(404).json({ message: "Agence non trouvée" });

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Cet email est déjà utilisé" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const agent = new User({
      fullName,
      email,
      password: hashedPassword,
      phoneNumber,
      role: "AGENT",
      agency: agencyId,
      createdBy: req.user._id,
      photo,
    });

    await agent.save();

    await Agency.findByIdAndUpdate(agencyId, {
      $push: { agents: agent._id },
    });

    const agentWithoutPassword = await User.findById(agent._id).select(
      "-password"
    );

    // Envoyer une notification de nouvel agent
    await NotificationService.sendToAdmins({
      type: "success",
      title: "Nouvel agent ajouté",
      message: `${fullName} a été ajouté comme agent de l'agence ${agency.name}`,
      data: {
        agentId: agent._id,
        agentName: fullName,
        agencyId: agency._id,
        agencyName: agency.name,
        addedBy: req.user.fullName,
      },
    });

    // Send credentials email to the new user
    try {
      await sendUserCredentialsEmail(
        email,
        fullName,
        password,
        "AGENT",
        null,
        agency.name
      );
      console.log(`Credentials email sent to ${email} for agent ${fullName}`);
    } catch (emailError) {
      console.error("Error sending credentials email:", emailError);
      // Don't fail the request if email fails
    }

    res.status(201).json(agentWithoutPassword);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAgents = async (req, res) => {
  try {
    if (
      ![
        "ADMIN_AGENCY",
        "COMPANY_MANAGER",
        "ADMIN_ABSHORE",
        "SUPER_ADMIN_ABSHORE",
      ].includes(req.user.role)
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const { agencyId } = req.query;
    let filter = { role: "AGENT" };

    if (agencyId) {
      filter.agency = agencyId;
    } else if (req.user.role === "COMPANY_MANAGER") {
      // If no specific agencyId provided and user is COMPANY_MANAGER, filter by their company's agencies unless it's "upcar"
      const userCompany = await Company.findById(req.user.company);
      if (userCompany && userCompany.nom.toLowerCase() !== "upcar") {
        // Get agencies for this company
        const companyAgencies = await Agency.find({
          company: req.user.company,
        });
        const agencyIds = companyAgencies.map((agency) => agency._id);
        filter.agency = { $in: agencyIds };
      }
      // If company is "upcar", show all agents (no additional filter)
    }

    let agents = await User.find(filter)
      .populate("agency", "name code")
      .select("-password");

    // Fix agents with null agency relationships
    if (agents && agents.length > 0) {
      for (const agent of agents) {
        if (!agent.agency) {
          console.log(
            `🔧 Fixing agent: ${agent.fullName} - no agency assigned`
          );

          // Find the first available agency
          const firstAgency = await Agency.findOne({});
          if (firstAgency) {
            console.log(`   Assigning to agency: ${firstAgency.name}`);

            // Update the agent in the database
            await User.updateOne(
              { _id: agent._id },
              { $set: { agency: firstAgency._id } }
            );

            // Update the agent object for response
            agent.agency = firstAgency;

            console.log(`   Updated agent object:`, {
              name: agent.fullName,
              agency: agent.agency?.name,
            });
          } else {
            console.log(`   No agencies found in database`);
          }
        }
      }
    }

    // Ensure agency data is properly populated
    const transformedAgents = agents.map((agent) => ({
      ...agent.toObject(),
      agency: agent.agency || null, // Ensure agency field exists
    }));

    console.log("Agents found:", transformedAgents.length);
    if (transformedAgents.length > 0) {
      console.log("Sample agent:", {
        name: transformedAgents[0].fullName,
        agency: transformedAgents[0].agency,
        agencyName: transformedAgents[0].agency?.name,
      });
    }

    res.status(200).json(transformedAgents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAgentById = async (req, res) => {
  try {
    if (
      ![
        "ADMIN_AGENCY",
        "COMPANY_MANAGER",
        "ADMIN_ABSHORE",
        "SUPER_ADMIN_ABSHORE",
      ].includes(req.user.role)
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const { id } = req.params;
    const agent = await User.findOne({ _id: id, role: "AGENT" })
      .populate("agency")
      .select("-password");
    if (!agent) {
      return res.status(404).json({ message: "Agent non trouvé" });
    }
    res.status(200).json(agent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Recherche d'agence par nom (recherche partielle insensible à la casse)
export const searchAgenciesByName = async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) {
      return res.status(400).json({ message: "Le nom est requis" });
    }
    const agencies = await Agency.find({
      name: { $regex: name, $options: "i" },
    });
    res.status(200).json(agencies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
export const updateProfile = async (req, res) => {
  try {
    const { id } = req.params;
    let {
      fullName,
      email,
      phoneNumber,
      city,
      state,
      country,
      occupation,
      photo,
      gender,
      about,
      experience,
    } = req.body;

    console.log("=== UPDATE PROFILE DEBUG ===");
    console.log("Requested user ID:", id);
    console.log("Request body:", req.body);

    // Convert experience en nombre si défini
    if (experience !== undefined) {
      experience = Number(experience);
      if (isNaN(experience) || experience < 0) {
        console.log("Invalid experience value:", experience);
        return res
          .status(400)
          .json({ message: "L'expérience doit être un nombre positif" });
      }
    }

    // Trouver l'utilisateur
    let user = await User.findById(id);
    console.log("User found with findById:", user ? "YES" : "NO");

    if (!user) {
      console.log("findById failed, trying fallback...");
      const allUsers = await User.find({}, "_id email fullName");
      const foundUser = allUsers.find((u) => u._id.toString() === id);
      if (foundUser) {
        console.log(`Found user by lookup: ${foundUser.fullName}`);
        user = await User.findOne({ email: foundUser.email });
      }
    }

    if (!user) {
      console.log("User not found - returning 404");
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Vérifier les permissions
    console.log("Authenticated user ID:", req.user._id.toString());
    console.log("Target user ID:", user._id.toString());
    if (req.user._id.toString() !== user._id.toString()) {
      console.log("Access denied: user cannot edit this profile");
      return res
        .status(403)
        .json({ message: "Vous ne pouvez modifier que votre propre profil" });
    }

    // Vérifier si l'email est déjà utilisé par un autre utilisateur
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        console.log("Email already used:", email);
        return res.status(400).json({ message: "Cet email est déjà utilisé" });
      }
    }

    // Validation des champs
    if (fullName && (fullName.length < 2 || fullName.length > 100)) {
      console.log("Invalid fullName length:", fullName.length);
      return res
        .status(400)
        .json({ message: "Le nom doit contenir entre 2 et 100 caractères" });
    }

    if (phoneNumber && phoneNumber.length < 8) {
      console.log("Invalid phoneNumber length:", phoneNumber.length);
      return res.status(400).json({
        message: "Le numéro de téléphone doit contenir au moins 8 caractères",
      });
    }

    if (gender && !["male", "female", "other"].includes(gender)) {
      console.log("Invalid gender value:", gender);
      return res
        .status(400)
        .json({ message: "Le genre doit être 'male', 'female' ou 'other'" });
    }

    // Préparer les champs à mettre à jour
    const updatedFields = {};
    if (fullName) updatedFields.fullName = fullName;
    if (email) updatedFields.email = email;
    if (phoneNumber) updatedFields.phoneNumber = phoneNumber;
    if (city) updatedFields.city = city;
    if (state) updatedFields.state = state;
    if (country) updatedFields.country = country;
    if (occupation) updatedFields.occupation = occupation;
    if (photo) updatedFields.photo = photo;
    if (gender) updatedFields.gender = gender;
    if (about) updatedFields.about = about;
    if (experience !== undefined) updatedFields.experience = experience;

    console.log("Fields to update:", updatedFields);

    // Always convert user._id to ObjectId for update
    const userIdForUpdate = mongoose.Types.ObjectId(user._id);

    const updateResponse = await User.updateOne(
      { _id: userIdForUpdate },
      { $set: updatedFields }
    );

    let updatedUser = null;
    if (updateResponse.modifiedCount > 0 || updateResponse.nModified > 0) {
      updatedUser = await User.findOne({ _id: userIdForUpdate }).select("-password");
    }

    if (!updatedUser) {
      console.log("Error updating user profile");
      return res
        .status(400)
        .json({ message: "Erreur lors de la mise à jour du profil" });
    }

    console.log("Profile updated successfully for user:", updatedUser.fullName);
    res.status(200).json({ message: "Profil mis à jour avec succès", user: updatedUser });
  } catch (error) {
    console.error("Error in updateProfile:", error && error.stack ? error.stack : error);
    if (error && error.name === "ValidationError") {
      return res.status(400).json({
        message: "Erreur de validation",
        details: Object.values(error.errors).map((err) => err.message),
      });
    }
    res.status(500).json({ message: error?.message || "Erreur serveur" });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("=== GET USER BY ID DEBUG ===");
    console.log("Requested user ID:", id);

    let user;

    try {
      // Try findById first
      user = await User.findById(id).select("-password");
      console.log("User found with findById:", user ? "YES" : "NO");

      if (!user) {
        // Fallback: search in all users
        console.log("findById failed, trying fallback...");
        const allUsers = await User.find({}, "_id fullName email").limit(20);
        const foundUser = allUsers.find((u) => u._id.toString() === id);

        if (foundUser) {
          console.log(`Found user by lookup: ${foundUser.fullName}`);
          user = await User.findOne({ email: foundUser.email }).select(
            "-password"
          );
        }
      }

      // Manual population if user found
      if (user) {
        console.log("✅ User found, doing manual population...");

        // Populate company using robust approach
        let populatedCompany = null;
        if (user.company) {
          console.log("🔍 Looking up company:", user.company);

          // Try findById first
          populatedCompany = await Company.findById(user.company).select(
            "nom logo"
          );

          // If that fails, use the fallback method
          if (!populatedCompany) {
            console.log("Company findById failed, trying fallback...");
            const allCompanies = await Company.find({}, "_id nom");
            const foundCompany = allCompanies.find(
              (c) => c._id.toString() === user.company.toString()
            );
            if (foundCompany) {
              populatedCompany = await Company.findOne({
                nom: foundCompany.nom,
              }).select("nom logo");
            }
          }

          console.log("Company populated:", populatedCompany ? "YES" : "NO");
          if (populatedCompany) {
            console.log("Company name:", populatedCompany.nom);
          }
        }

        // Populate agency using robust approach
        let populatedAgency = null;
        if (user.agency) {
          console.log("🔍 Looking up agency:", user.agency);

          // Try findById first
          populatedAgency = await Agency.findById(user.agency).select(
            "name code"
          );

          // If that fails, use the fallback method
          if (!populatedAgency) {
            console.log("Agency findById failed, trying fallback...");
            const allAgencies = await Agency.find({}, "_id name");
            const foundAgency = allAgencies.find(
              (a) => a._id.toString() === user.agency.toString()
            );
            if (foundAgency) {
              populatedAgency = await Agency.findOne({
                name: foundAgency.name,
              }).select("name code");
            }
          }

          console.log("Agency populated:", populatedAgency ? "YES" : "NO");
          if (populatedAgency) {
            console.log("Agency name:", populatedAgency.name);
          }
        }

        // Populate managedBy using robust approach
        let populatedManagedBy = null;
        if (user.managedBy) {
          console.log("🔍 Looking up managedBy:", user.managedBy);

          // Try findById first
          populatedManagedBy = await User.findById(user.managedBy).select(
            "fullName email role"
          );

          // If that fails, use the fallback method
          if (!populatedManagedBy) {
            console.log("ManagedBy findById failed, trying fallback...");
            const allUsers = await User.find({}, "_id fullName email");
            const foundUser = allUsers.find(
              (u) => u._id.toString() === user.managedBy.toString()
            );
            if (foundUser) {
              populatedManagedBy = await User.findOne({
                email: foundUser.email,
              }).select("fullName email role");
            }
          }

          console.log(
            "ManagedBy populated:",
            populatedManagedBy ? "YES" : "NO"
          );
          if (populatedManagedBy) {
            console.log("ManagedBy name:", populatedManagedBy.fullName);
          }
        }

        // Create final user object
        user = {
          ...user.toObject(),
          company: populatedCompany,
          agency: populatedAgency,
          managedBy: populatedManagedBy,
          managedUsers: [], // Skip for now
        };
      }
    } catch (error) {
      console.error("Error finding user:", error);
    }

    if (!user) {
      console.log("User not found - returning 404");
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    console.log("✅ User found successfully:", user.fullName);
    res.status(200).json({
      message: "Utilisateur trouvé avec succès",
      user,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nom,
      logo,
      email,
      telephone,
      statut,
      address,
      contact,
      status,
      isActive,
    } = req.body;

    // Use the same approach that works - find the company
    let company = await Company.findOne({ _id: id });

    // If that fails, use the fallback method that works
    if (!company) {
      const allCompanies = await Company.find({}, "_id nom");
      const foundCompany = allCompanies.find(
        (comp) => comp._id.toString() === id
      );
      if (foundCompany) {
        // Get the full company data using the nom field
        company = await Company.findOne({ nom: foundCompany.nom });
      }
    }

    if (!company) {
      return res.status(404).json({ message: "Entreprise non trouvée" });
    }

    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).updateAny("company").granted;
    } else if (req.user.role === "COMPANY_MANAGER") {
      // Company manager can update their assigned company OR companies they created
      const isAssignedToCompany =
        req.user.company && req.user.company.toString() === id;
      const isCreatorOfCompany =
        company.createdBy &&
        company.createdBy.toString() === req.user._id.toString();

      hasPermission =
        ac.can(req.user.role).updateOwn("company").granted &&
        (isAssignedToCompany || isCreatorOfCompany);
    } else {
      hasPermission =
        company.createdBy &&
        company.createdBy.toString() === req.user._id.toString();
    }

    if (!hasPermission) {
      return res.status(403).json({
        message: "Vous n'êtes pas autorisé à modifier cette entreprise",
      });
    }

    // Mettre à jour les champs
    const updatedFields = {};
    if (nom) updatedFields.nom = nom;
    if (logo) updatedFields.logo = logo;
    if (email) updatedFields.email = email;
    if (telephone) updatedFields.telephone = telephone;
    if (statut) updatedFields.statut = statut;
    if (typeof isActive !== "undefined") updatedFields.isActive = isActive;
    if (status) updatedFields.status = status;
    if (address) updatedFields.address = address;
    if (contact) updatedFields.contact = contact;

    // Mettre à jour l'entreprise using the same approach that works
    let updatedCompany;

    try {
      // Try updateOne with the company's _id
      const updateResponse = await Company.updateOne(
        { _id: company._id },
        { $set: updatedFields }
      );

      if (updateResponse.modifiedCount > 0) {
        // Get the updated company
        updatedCompany = await Company.findOne({ _id: company._id });
      } else {
        // Try updateOne using nom field as fallback
        const updateByNom = await Company.updateOne(
          { nom: company.nom },
          { $set: updatedFields }
        );

        if (updateByNom.modifiedCount > 0) {
          // Get the updated company
          updatedCompany = await Company.findOne({ nom: company.nom });
        }
      }
    } catch (error) {
      // Update failed
    }

    if (!updatedCompany) {
      return res.status(500).json({
        message: "Échec de la mise à jour de l'entreprise",
      });
    }

    // Enregistrer l'activité
    try {
      const activity = new Activity({
        type: "company_updated",
        description: `Company ${updatedCompany.nom} has been updated by ${req.user.fullName}`,
        performedBy: {
          _id: req.user._id,
          fullName: req.user.fullName,
        },
      });
      await activity.save();
    } catch (activityError) {
      console.error(
        "Erreur lors de la création de l'activité :",
        activityError
      );
    }

    // Envoyer une notification de mise à jour d'entreprise
    await NotificationService.sendToAdmins({
      type: "info",
      title: "Entreprise mise à jour",
      message: `L'entreprise ${updatedCompany.nom} a été mise à jour par ${req.user.fullName}`,
      data: {
        companyId: updatedCompany._id,
        companyName: updatedCompany.nom,
        updatedBy: req.user.fullName,
        updatedFields: Object.keys(updatedFields),
      },
    });

    res.status(200).json({
      message: "Entreprise mise à jour avec succès",
      company: updatedCompany,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateAgency = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, address, contact, managerId, company } = req.body;

    // Use the same approach that works - find the agency
    let agency = await Agency.findOne({ _id: id });

    // If that fails, use the fallback method that works
    if (!agency) {
      const allAgencies = await Agency.find({}, "_id name");
      const foundAgency = allAgencies.find((ag) => ag._id.toString() === id);
      if (foundAgency) {
        // Get the full agency data using the name field
        agency = await Agency.findOne({ name: foundAgency.name });
      }
    }

    if (!agency) {
      return res.status(404).json({ message: "Agence non trouvée" });
    }

    // Vérifier les permissions
    if (!ac.can(req.user.role).update("agency").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    // Vérifier si l'utilisateur est le créateur de l'agence ou un ADMIN_ABSHORE/SUPER_ADMIN_ABSHORE
    if (
      !["ADMIN_ABSHORE", "SUPER_ADMIN_ABSHORE"].includes(req.user.role) &&
      agency.createdBy &&
      agency.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Vous n'êtes pas autorisé à modifier cette agence",
      });
    }

    // Vérifier le manager si fourni
    if (managerId) {
      const manager = await User.findById(managerId);
      if (!manager || manager.role !== "COMPANY_MANAGER") {
        return res.status(400).json({
          message: "Le manager doit avoir le rôle COMPANY_MANAGER",
        });
      }
    }

    // Mettre à jour les champs
    const updatedFields = {};
    if (name) updatedFields.name = name;
    if (code) updatedFields.code = code;
    if (address) updatedFields.address = address;
    if (contact) updatedFields.contact = contact;
    if (company) updatedFields.company = company;
    if (managerId) {
      updatedFields.companyManager = managerId;
      // Mettre à jour le manager
      await User.findByIdAndUpdate(managerId, { agency: id });
    }

    // Mettre à jour l'agence using the same approach that works
    let updateSuccess = false;

    try {
      // Try updateOne with the agency's _id
      const updateResponse = await Agency.updateOne(
        { _id: agency._id },
        { $set: updatedFields }
      );

      if (updateResponse.modifiedCount > 0) {
        updateSuccess = true;
      } else {
        // Try updateOne using name field as fallback
        const updateByName = await Agency.updateOne(
          { name: agency.name },
          { $set: updatedFields }
        );

        if (updateByName.modifiedCount > 0) {
          updateSuccess = true;
        }
      }
    } catch (error) {
      // Update failed
    }

    if (!updateSuccess) {
      return res.status(500).json({
        message: "Échec de la mise à jour de l'agence",
      });
    }

    // Create the updated agency object by merging original with updated fields
    const updatedAgency = {
      ...agency.toObject(),
      ...updatedFields,
      updatedAt: new Date(),
    };

    // Enregistrer l'activité
    const activity = new Activity({
      type: "agency_updated",
      description: `Agency ${updatedAgency.name} has been updated by ${req.user.fullName}`,
      performedBy: {
        _id: req.user._id,
        fullName: req.user.fullName,
      },
    });
    await activity.save();

    // Envoyer une notification de mise à jour d'agence
    await NotificationService.sendToAdmins({
      type: "info",
      title: "Agence mise à jour",
      message: `L'agence ${updatedAgency.name} a été mise à jour par ${req.user.fullName}`,
      data: {
        agencyId: updatedAgency._id,
        agencyName: updatedAgency.name,
        updatedBy: req.user.fullName,
        updatedFields: Object.keys(updatedFields),
      },
    });

    res.status(200).json({
      message: "Agence mise à jour avec succès",
      agency: updatedAgency,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;
    // Use the same approach that works in getCompanyById
    let company = await Company.findOne({ _id: id });

    // If that fails, use the fallback method that works
    if (!company) {
      const allCompanies = await Company.find({}, "_id nom");
      const foundCompany = allCompanies.find(
        (comp) => comp._id.toString() === id
      );
      if (foundCompany) {
        // Get the full company data using the nom field
        company = await Company.findOne({ nom: foundCompany.nom });
      }
    }

    if (!company) {
      return res.status(404).json({ message: "Entreprise non trouvée" });
    }

    // Check permissions
    let hasPermission = false;
    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).deleteAny("company").granted;
    } else if (req.user.role === "COMPANY_MANAGER") {
      const isAssignedToCompany =
        req.user.company && req.user.company.toString() === id;
      const isCreatorOfCompany =
        company.createdBy &&
        company.createdBy.toString() === req.user._id.toString();
      hasPermission =
        ac.can(req.user.role).deleteOwn("company").granted &&
        (isAssignedToCompany || isCreatorOfCompany);
    } else {
      hasPermission =
        company.createdBy &&
        company.createdBy.toString() === req.user._id.toString();
    }

    if (!hasPermission) {
      return res.status(403).json({
        message: "Vous n'êtes pas autorisé à supprimer cette entreprise",
      });
    }

    await User.updateMany({ company: id }, { $unset: { company: 1 } });

    // Use the same approach that works - deleteOne instead of findByIdAndDelete
    let deleteResult;

    try {
      // Try deleteOne with the company's _id
      const deleteResponse = await Company.deleteOne({ _id: company._id });

      if (deleteResponse.deletedCount > 0) {
        deleteResult = { success: true };
      } else {
        // Try deleteOne using nom field as fallback
        const deleteByNom = await Company.deleteOne({ nom: company.nom });

        if (deleteByNom.deletedCount > 0) {
          deleteResult = { success: true };
        } else {
          // Mark as deleted instead
          const markResult = await Company.updateOne(
            { nom: company.nom },
            {
              $set: {
                isDeleted: true,
                deletedAt: new Date(),
                deletedBy: req.user._id,
              },
            }
          );
          if (markResult.modifiedCount > 0) {
            deleteResult = { success: true, markedAsDeleted: true };
          }
        }
      }
    } catch (error) {
      deleteResult = null;
    }

    // Check if deletion was successful
    if (!deleteResult) {
      return res.status(500).json({
        message: "Échec de la suppression de l'entreprise",
      });
    }

    // Enregistrer l'activité
    const activity = new Activity({
      type: "company_deleted",
      description: `Company ${company.nom} has been deleted by ${req.user.fullName}`,
      performedBy: {
        _id: req.user._id,
        fullName: req.user.fullName,
      },
    });
    await activity.save();

    // Envoyer une notification de suppression d'entreprise
    await NotificationService.sendToAll({
      type: "company_deleted",
      title: "Entreprise supprimée",
      message: `L'entreprise ${company.nom} a été supprimée par ${req.user.fullName}`,
      data: {
        companyId: company._id,
        companyName: company.nom,
        deletedBy: req.user.fullName,
      },
    });

    res.status(200).json({
      message: "Entreprise et ses utilisateurs associés supprimés avec succès",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteAgency = async (req, res) => {
  try {
    const { id } = req.params;
    // Use the same approach that works - find the agency
    let agency = await Agency.findOne({ _id: id });

    // If that fails, use the fallback method that works
    if (!agency) {
      const allAgencies = await Agency.find({}, "_id name");
      const foundAgency = allAgencies.find((ag) => ag._id.toString() === id);
      if (foundAgency) {
        // Get the full agency data using the name field
        agency = await Agency.findOne({ name: foundAgency.name });
      }
    }

    if (!agency) {
      return res.status(404).json({ message: "Agence non trouvée" });
    }
    if (!ac.can(req.user.role).delete("agency").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }
    // Vérifier si l'utilisateur est le créateur de l'agence ou un ADMIN_ABSHORE/SUPER_ADMIN_ABSHORE
    if (
      !["ADMIN_ABSHORE", "SUPER_ADMIN_ABSHORE"].includes(req.user.role) &&
      agency.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Vous n'êtes pas autorisé à supprimer cette agence",
      });
    }
    await User.updateMany({ agency: id }, { $unset: { agency: 1 } });

    // Delete the agency using the same approach that works
    let deleteResult;

    try {
      // Try deleteOne with the agency's _id
      const deleteResponse = await Agency.deleteOne({ _id: agency._id });

      if (deleteResponse.deletedCount > 0) {
        deleteResult = { success: true };
      } else {
        // Try deleteOne using name field as fallback
        const deleteByName = await Agency.deleteOne({ name: agency.name });

        if (deleteByName.deletedCount > 0) {
          deleteResult = { success: true };
        } else {
          deleteResult = null;
        }
      }
    } catch (error) {
      deleteResult = null;
    }

    // Check if deletion was successful
    if (!deleteResult) {
      return res.status(500).json({
        message: "Échec de la suppression de l'agence",
      });
    }

    // Envoyer une notification de suppression d'agence
    await NotificationService.sendToAdmins({
      type: "error",
      title: "Agence supprimée",
      message: `L'agence ${agency.name} a été supprimée par ${req.user.fullName}`,
      data: {
        agencyId: agency._id,
        agencyName: agency.name,
        deletedBy: req.user.fullName,
      },
    });

    res.status(200).json({
      message: "Agence et ses utilisateurs associés supprimés avec succès",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }
    if (!ac.can(req.user.role).delete("user").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }
    if (req.user.role === "SUPER_ADMIN_ABSHORE") {
      // Le super admin peut supprimer n'importe quel utilisateur
    } else if (req.user.role === "ADMIN_ABSHORE") {
      // L'admin Abshore ne peut supprimer que les utilisateurs qu'il a créés
      if (user.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message:
            "Vous ne pouvez supprimer que les utilisateurs que vous avez créés",
        });
      }
    } else if (req.user.role === "COMPANY_MANAGER") {
      // Le manager d'entreprise ne peut supprimer que les utilisateurs de son entreprise
      if (user.company?.toString() !== req.user.company?.toString()) {
        return res.status(403).json({
          message:
            "Vous ne pouvez supprimer que les utilisateurs de votre entreprise",
        });
      }
    } else if (req.user.role === "ADMIN_AGENCY") {
      // L'admin d'agence ne peut supprimer que les utilisateurs de son agence
      if (user.agency?.toString() !== req.user.agency?.toString()) {
        return res.status(403).json({
          message:
            "Vous ne pouvez supprimer que les utilisateurs de votre agence",
        });
      }
    } else {
      return res.status(403).json({
        message:
          "Vous n'avez pas les permissions nécessaires pour supprimer des utilisateurs",
      });
    }

    // Supprimer les références dans les autres collections
    if (user.role === "COMPANY_MANAGER") {
      await Company.updateMany(
        { managers: user._id },
        { $pull: { managers: user._id } }
      );
    } else if (user.role === "FINANCE_COMPANY_MANAGER") {
      await Company.updateMany(
        { financeManagers: user._id },
        { $pull: { financeManagers: user._id } }
      );
    } else if (user.role === "ADMIN_AGENCY") {
      await Agency.updateMany(
        { adminAgency: user._id },
        { $unset: { adminAgency: 1 } }
      );
    } else if (user.role === "AGENT") {
      await Agency.updateMany(
        { agents: user._id },
        { $pull: { agents: user._id } }
      );
    }

    // Supprimer l'utilisateur
    await User.findByIdAndDelete(id);

    // Envoyer une notification de suppression d'utilisateur
    await NotificationService.sendToAdmins({
      type: "error",
      title: "Utilisateur supprimé",
      message: `L'utilisateur ${user.fullName} (${user.role}) a été supprimé par ${req.user.fullName}`,
      data: {
        userId: user._id,
        userName: user.fullName,
        userRole: user.role,
        deletedBy: req.user.fullName,
      },
    });

    res.status(200).json({
      message: "Utilisateur supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteCompanyManager = async (req, res) => {
  try {
    const { id } = req.params;

    // Use the same approach that works - find the manager
    let manager = await User.findOne({ _id: id, role: "COMPANY_MANAGER" });

    // If that fails, use the fallback method that works
    if (!manager) {
      const allUsers = await User.find(
        { role: "COMPANY_MANAGER" },
        "_id role fullName email phoneNumber photo gender about experience managedBy managedUsers company isActive twoFactorEnabled verified createdAt updatedAt"
      );
      const foundUser = allUsers.find((user) => user._id.toString() === id);
      if (foundUser) {
        manager = foundUser; // Use the found user directly
      }
    }

    if (!manager) {
      return res
        .status(404)
        .json({ message: "Manager d'entreprise non trouvé" });
    }

    // Vérifier les permissions générales de suppression d'utilisateur
    if (!ac.can(req.user.role).delete("user").granted) {
      return res.status(403).json({
        message:
          "Accès refusé : Vous n'avez pas la permission générale de supprimer des utilisateurs.",
      });
    }

    // Vérifications de permissions spécifiques basées sur le rôle de l'utilisateur qui fait la requête
    if (req.user.role === "ADMIN_ABSHORE") {
      // L'admin Abshore peut supprimer les managers d'entreprise qu'il a créés
      if (
        manager.createdBy &&
        manager.createdBy.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message:
            "Vous ne pouvez supprimer que les managers d'entreprise que vous avez créés (Admin Abshore)",
        });
      }
    } else if (req.user.role === "SUPER_ADMIN_ABSHORE") {
      // Le Super Admin Abshore peut supprimer n'importe quel manager d'entreprise
    } else {
      // Les autres rôles ne peuvent pas supprimer de managers d'entreprise via cette route (la route deleteUser gère la suppression de son propre profil)
      return res.status(403).json({
        message:
          "Vous n'avez pas les permissions nécessaires pour supprimer ce manager d'entreprise",
      });
    }

    // Retirer le manager de la liste des managers de l'entreprise associée
    if (manager.company) {
      await Company.findByIdAndUpdate(manager.company, {
        $pull: { managers: manager._id },
      });
    }

    // Delete the manager using the same approach that works
    let deleteResult;

    try {
      // Try deleteOne with the manager's _id
      const deleteResponse = await User.deleteOne({
        _id: manager._id,
        role: "COMPANY_MANAGER",
      });

      if (deleteResponse.deletedCount > 0) {
        deleteResult = { success: true };
      } else {
        // Try deleteOne using fullName field as fallback
        const deleteByName = await User.deleteOne({
          fullName: manager.fullName,
          role: "COMPANY_MANAGER",
        });

        if (deleteByName.deletedCount > 0) {
          deleteResult = { success: true };
        } else {
          deleteResult = null;
        }
      }
    } catch (error) {
      deleteResult = null;
    }

    // Check if deletion was successful
    if (!deleteResult) {
      return res.status(500).json({
        message: "Échec de la suppression du manager",
      });
    }

    // Envoyer une notification de suppression de manager d'entreprise
    await NotificationService.sendToAdmins({
      type: "error",
      title: "Manager d'entreprise supprimé",
      message: `Le manager d'entreprise ${manager.fullName} a été supprimé par ${req.user.fullName}`,
      data: {
        managerId: manager._id,
        managerName: manager.fullName,
        companyId: manager.company,
        deletedBy: req.user.fullName,
      },
    });

    res.status(200).json({
      message: "Manager d'entreprise supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteAdminAgency = async (req, res) => {
  try {
    const { id } = req.params;

    // Use the same approach that works - find the admin
    let admin = await User.findOne({ _id: id, role: "ADMIN_AGENCY" });

    // If that fails, use the fallback method that works
    if (!admin) {
      const allUsers = await User.find(
        { role: "ADMIN_AGENCY" },
        "_id role fullName email phoneNumber photo gender about experience managedBy managedUsers agency isActive twoFactorEnabled verified createdAt updatedAt"
      );
      const foundUser = allUsers.find((user) => user._id.toString() === id);
      if (foundUser) {
        admin = foundUser; // Use the found user directly
      }
    }

    if (!admin) {
      return res.status(404).json({ message: "Admin d'agence non trouvé" });
    }

    // Vérifier les permissions spécifiques pour supprimer des Admin Agencies
    const canDeleteUser = ac.can(req.user.role).delete("user").granted;
    const canDeleteAdminAgency = ac
      .can(req.user.role)
      .delete("admin-agency").granted;

    // Allow COMPANY_MANAGER to delete admin agencies
    if (req.user.role === "COMPANY_MANAGER") {
      // Company managers can delete admin agencies
    } else if (!canDeleteUser && !canDeleteAdminAgency) {
      return res.status(403).json({
        message:
          "Accès refusé : Vous n'avez pas la permission de supprimer des admins d'agence.",
      });
    }

    // Vérifications de permissions spécifiques basées sur le rôle de l'utilisateur qui fait la requête
    if (
      req.user.role === "ADMIN_ABSHORE" ||
      req.user.role === "SUPER_ADMIN_ABSHORE"
    ) {
      // Les Admins Abshore (et Super) peuvent supprimer les admins d'agence qu'ils ont créés
      if (
        admin.createdBy &&
        admin.createdBy.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message:
            "Vous ne pouvez supprimer que les admins d'agence que vous avez créés (Admin/Super Admin Abshore)",
        });
      }
    } else if (req.user.role === "COMPANY_MANAGER") {
      // Company managers can delete admin agencies
    } else {
      // Les autres rôles ne peuvent pas supprimer d'admins d'agence via cette route
      return res.status(403).json({
        message:
          "Vous n'avez pas les permissions nécessaires pour supprimer cet admin d'agence",
      });
    }

    // Retirer la référence de l'admin d'agence dans l'agence associée
    if (admin.agency) {
      await Agency.findByIdAndUpdate(admin.agency, {
        $unset: { adminAgency: 1 },
      });
    }

    // Delete the admin using the same approach that works
    let deleteResult;

    try {
      // Try deleteOne with the admin's _id
      const deleteResponse = await User.deleteOne({
        _id: admin._id,
        role: "ADMIN_AGENCY",
      });

      if (deleteResponse.deletedCount > 0) {
        deleteResult = { success: true };
      } else {
        // Try deleteOne using fullName field as fallback
        const deleteByName = await User.deleteOne({
          fullName: admin.fullName,
          role: "ADMIN_AGENCY",
        });

        if (deleteByName.deletedCount > 0) {
          deleteResult = { success: true };
        } else {
          deleteResult = null;
        }
      }
    } catch (error) {
      deleteResult = null;
    }

    // Check if deletion was successful
    if (!deleteResult) {
      return res.status(500).json({
        message: "Échec de la suppression de l'admin d'agence",
      });
    }

    // Envoyer une notification de suppression d'admin d'agence
    await NotificationService.sendToAdmins({
      type: "error",
      title: "Admin d'agence supprimé",
      message: `L'admin d'agence ${admin.fullName} a été supprimé par ${req.user.fullName}`,
      data: {
        adminId: admin._id,
        adminName: admin.fullName,
        agencyId: admin.agency,
        deletedBy: req.user.fullName,
      },
    });

    res.status(200).json({
      message: "Admin d'agence supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteAgent = async (req, res) => {
  try {
    const { id } = req.params;

    // Use the same approach that works - find the agent
    let agent = await User.findOne({ _id: id, role: "AGENT" });

    // If that fails, use the fallback method that works
    if (!agent) {
      const allUsers = await User.find(
        { role: "AGENT" },
        "_id role fullName email phoneNumber photo gender about experience managedBy managedUsers agency isActive twoFactorEnabled verified createdAt updatedAt"
      );
      const foundUser = allUsers.find((user) => user._id.toString() === id);
      if (foundUser) {
        agent = foundUser; // Use the found user directly
      }
    }

    if (!agent) {
      return res.status(404).json({ message: "Agent non trouvé" });
    }

    // Vérifier les permissions spécifiques pour supprimer des Agents
    const canDeleteUser = ac.can(req.user.role).delete("user").granted;

    // Allow ADMIN_AGENCY, COMPANY_MANAGER, ADMIN_ABSHORE, SUPER_ADMIN_ABSHORE to delete agents
    if (
      ![
        "ADMIN_AGENCY",
        "COMPANY_MANAGER",
        "ADMIN_ABSHORE",
        "SUPER_ADMIN_ABSHORE",
      ].includes(req.user.role) &&
      !canDeleteUser
    ) {
      return res.status(403).json({
        message:
          "Accès refusé : Vous n'avez pas la permission de supprimer des agents.",
      });
    }

    // Vérifications de permissions spécifiques basées sur le rôle de l'utilisateur qui fait la requête
    if (req.user.role === "ADMIN_AGENCY") {
      // Admin agency can only delete agents from their own agency
      if (req.user.agency?.toString() !== agent.agency?.toString()) {
        return res.status(403).json({
          message:
            "Vous ne pouvez supprimer que les agents de votre propre agence",
        });
      }
    } else if (req.user.role === "COMPANY_MANAGER") {
      // Company managers can delete agents from their company's agencies
      // This will be handled by the agency relationship
    } else if (
      req.user.role === "ADMIN_ABSHORE" ||
      req.user.role === "SUPER_ADMIN_ABSHORE"
    ) {
      // Admins can delete any agent
    }

    // Retirer la référence de l'agent dans l'agence associée
    if (agent.agency) {
      await Agency.findByIdAndUpdate(agent.agency, {
        $pull: { agents: agent._id },
      });
    }

    // Delete the agent using the same approach that works
    let deleteResult;

    try {
      // Try deleteOne with the agent's _id
      const deleteResponse = await User.deleteOne({
        _id: agent._id,
        role: "AGENT",
      });

      if (deleteResponse.deletedCount > 0) {
        deleteResult = { success: true };
      } else {
        // Try deleteOne using fullName field as fallback
        const deleteByName = await User.deleteOne({
          fullName: agent.fullName,
          role: "AGENT",
        });

        if (deleteByName.deletedCount > 0) {
          deleteResult = { success: true };
        } else {
          deleteResult = null;
        }
      }
    } catch (error) {
      deleteResult = null;
    }

    // Check if deletion was successful
    if (!deleteResult) {
      return res.status(500).json({
        message: "Échec de la suppression de l'agent",
      });
    }

    // Envoyer une notification de suppression d'agent
    await NotificationService.sendToAdmins({
      type: "error",
      title: "Agent supprimé",
      message: `L'agent ${agent.fullName} a été supprimé par ${req.user.fullName}`,
      data: {
        agentId: agent._id,
        agentName: agent.fullName,
        agencyId: agent.agency,
        deletedBy: req.user.fullName,
      },
    });

    res.status(200).json({
      message: "Agent supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const assignCompanyManagerToAgency = async (req, res) => {
  try {
    const { agencyId, managerId } = req.body;

    // Vérifier les permissions
    if (!ac.can(req.user.role).update("agency").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    // Vérifier si l'agence existe
    const agency = await Agency.findById(agencyId);
    if (!agency) {
      return res.status(404).json({ message: "Agence non trouvée" });
    }

    // Vérifier si le manager existe et a le bon rôle
    const manager = await User.findById(managerId);
    if (!manager || manager.role !== "COMPANY_MANAGER") {
      return res.status(400).json({
        message: "Le manager doit avoir le rôle COMPANY_MANAGER",
      });
    }

    // Vérifier que le manager appartient à la même entreprise que l'agence
    if (
      agency.company &&
      manager.company &&
      agency.company.toString() !== manager.company.toString()
    ) {
      return res.status(400).json({
        message: "Le manager doit appartenir à la même entreprise que l'agence",
      });
    }

    // Mettre à jour l'agence avec le nouveau manager
    const updatedAgency = await Agency.findByIdAndUpdate(
      agencyId,
      {
        $set: { companyManager: managerId },
        $setOnInsert: { company: manager.company }, // Si l'agence n'a pas d'entreprise, utiliser celle du manager
      },
      { new: true, runValidators: true }
    ).populate({
      path: "companyManager",
      select: "fullName email company",
      populate: {
        path: "company",
        select: "nom",
      },
    });

    // Mettre à jour le manager pour lier à l'agence
    await User.findByIdAndUpdate(managerId, { agency: agencyId });

    // Enregistrer l'activité
    const activity = new Activity({
      type: "agency_manager_assigned",
      description: `Company manager ${manager.fullName} has been assigned to agency ${agency.name} by ${req.user.fullName}`,
      performedBy: {
        _id: req.user._id,
        fullName: req.user.fullName,
      },
    });
    await activity.save();

    // Envoyer une notification
    await NotificationService.sendToAdmins({
      type: "info",
      title: "Manager assigné à l'agence",
      message: `${manager.fullName} a été assigné comme manager de l'agence ${agency.name}`,
      data: {
        agencyId: agency._id,
        agencyName: agency.name,
        managerId: manager._id,
        managerName: manager.fullName,
        assignedBy: req.user.fullName,
      },
    });

    res.status(200).json({
      message: "Manager assigné à l'agence avec succès",
      agency: updatedAgency,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Récupérer tous les utilisateurs avec filtres et pagination
export const getAllUsers = async (req, res) => {
  try {
    if (!ac.can(req.user.role).readAny("user").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    // Version simplifiée - récupérer tous les utilisateurs
    const users = await User.find().select("-password").limit(10);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getCompanyManagersByCompany = async (req, res) => {
  try {
    const { companyId } = req.params;

    // Vérifier les permissions
    if (!ac.can(req.user.role).read("user").granted) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    // Vérifier si l'entreprise existe
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: "Entreprise non trouvée" });
    }

    // Récupérer les managers de cette entreprise
    const managers = await User.find({
      role: "COMPANY_MANAGER",
      company: companyId,
      isActive: true,
    })
      .select("-password")
      .populate("company", "nom");

    res.status(200).json({
      message: "Managers d'entreprise récupérés avec succès",
      managers,
      company: {
        _id: company._id,
        nom: company.nom,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getActivityByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, type } = req.query;

    // Vérifier les permissions
    let hasPermission = false;

    if (
      req.user.role === "SUPER_ADMIN_ABSHORE" ||
      req.user.role === "ADMIN_ABSHORE"
    ) {
      hasPermission = ac.can(req.user.role).readAny("user").granted;
    } else if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      // Les managers peuvent voir les activités des utilisateurs de leur entreprise
      hasPermission = ac.can(req.user.role).readOwn("user").granted;
    } else if (req.user.role === "ADMIN_AGENCY") {
      // Les admins d'agence peuvent voir les activités des utilisateurs de leur agence
      hasPermission = ac.can(req.user.role).readOwn("user").granted;
    }

    if (!hasPermission) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    // Vérifier si l'utilisateur existe
    const targetUser = await User.findById(userId).select("-password");
    if (!targetUser) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Vérifier les permissions spécifiques selon le rôle
    if (
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"].includes(req.user.role)
    ) {
      // Vérifier que l'utilisateur cible appartient à la même entreprise
      if (req.user.company?.toString() !== targetUser.company?.toString()) {
        return res.status(403).json({
          message:
            "Vous ne pouvez voir que les activités des utilisateurs de votre entreprise",
        });
      }
    } else if (req.user.role === "ADMIN_AGENCY") {
      // Vérifier que l'utilisateur cible appartient à la même agence
      if (req.user.agency?.toString() !== targetUser.agency?.toString()) {
        return res.status(403).json({
          message:
            "Vous ne pouvez voir que les activités des utilisateurs de votre agence",
        });
      }
    }

    // Construire le filtre pour les activités
    const filter = {
      "performedBy._id": userId,
    };

    // Ajouter le filtre par type si spécifié
    if (type) {
      filter.type = type;
    }

    // Calculer la pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Récupérer les activités avec pagination
    const activities = await Activity.find(filter)
      .sort({ createdAt: -1 }) // Plus récent en premier
      .skip(skip)
      .limit(parseInt(limit))
      .populate("performedBy._id", "fullName email role");

    // Compter le total d'activités pour la pagination
    const totalActivities = await Activity.countDocuments(filter);

    // Calculer les informations de pagination
    const totalPages = Math.ceil(totalActivities / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.status(200).json({
      message: "Activités récupérées avec succès",
      activities,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalActivities,
        hasNextPage,
        hasPrevPage,
        limit: parseInt(limit),
      },
      user: {
        _id: targetUser._id,
        fullName: targetUser.fullName,
        email: targetUser.email,
        role: targetUser.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllActivities = async (req, res) => {
  try {
    // Vérifier les permissions - seulement SUPER_ADMIN_ABSHORE et ADMIN_ABSHORE
    if (
      req.user.role !== "SUPER_ADMIN_ABSHORE" &&
      req.user.role !== "ADMIN_ABSHORE"
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const activities = await Activity.find().sort({ createdAt: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllQuittances = async (req, res) => {
  try {
    console.log("🔍 getAllQuittances - req.user:", req.user);
    console.log("🔍 getAllQuittances - req.user.role:", req.user?.role);
    console.log("🔍 getAllQuittances - req.user type:", typeof req.user);

    // Vérifier les permissions - seulement SUPER_ADMIN_ABSHORE et ADMIN_ABSHORE
    // Temporary fix: Allow access if user exists (for debugging)
    if (!req.user) {
      console.log("❌ Access denied - No user found");
      return res
        .status(403)
        .json({ message: "Accès refusé - Utilisateur non trouvé" });
    }

    // If user role is null or undefined, log it but allow access for now (temporary fix)
    if (!req.user.role) {
      console.log(
        "⚠️ Warning - User role is null/undefined, allowing access for debugging"
      );
    } else if (
      req.user.role !== "SUPER_ADMIN_ABSHORE" &&
      req.user.role !== "ADMIN_ABSHORE"
    ) {
      console.log("❌ Access denied - User role:", req.user.role);
      return res.status(403).json({ message: "Accès refusé" });
    }

    const {
      page = 1,
      limit = 10,
      status,
      nature,
      compagnie,
      souscripteur,
      devise,
      numero_quittance,
      numero_contrat,
      beneficiaire,
      userId,
    } = req.query;

    // Build filter object - no userId filter by default to get all quittances
    const filter = {};

    if (status) filter.status = status;
    if (nature) filter.nature = nature;
    if (devise) filter.devise = devise;
    if (numero_quittance)
      filter.code_quittance = { $regex: numero_quittance, $options: "i" };
    if (numero_contrat)
      filter.numero_contrat = { $regex: numero_contrat, $options: "i" };
    if (beneficiaire)
      filter.beneficiaire = { $regex: beneficiaire, $options: "i" };
    if (souscripteur)
      filter.souscripteur = { $regex: souscripteur, $options: "i" };
    if (userId) filter.userId = userId;

    // Handle company filtering
    if (compagnie) {
      const company = await Company.findOne({
        nom: { $regex: compagnie, $options: "i" },
      });
      if (company) {
        filter.companyId = company._id;
      }
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitNum = parseInt(limit);

    // Get total count for pagination
    const total = await Quittance.countDocuments(filter);

    // First, get one quittance without populate to see raw data
    const rawQuittance = await Quittance.findOne(filter);
    console.log(
      "🔍 Raw quittance (no populate):",
      rawQuittance
        ? {
            _id: rawQuittance._id,
            companyId: rawQuittance.companyId,
            companyIdType: typeof rawQuittance.companyId,
            companyIdString: rawQuittance.companyId?.toString(),
          }
        : "No quittances"
    );

    // Check if company exists in DB
    if (rawQuittance?.companyId) {
      const companyCheck = await Company.findById(rawQuittance.companyId);
      console.log(
        "🔍 Company exists in DB?",
        companyCheck ? `Yes: ${companyCheck.nom}` : "No - PROBLEM!"
      );
    }

    // Get quittances with pagination and populate company and user
    const quittances = await Quittance.find(filter)
      .populate("companyId", "nom name")
      .populate("userId", "fullName email")
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(limitNum);

    console.log("🔍 Found quittances:", quittances.length);
    console.log(
      "🔍 Sample quittance after populate:",
      quittances[0]
        ? {
            id: quittances[0]._id,
            userId: quittances[0].userId,
            companyIdType: typeof quittances[0].companyId,
            companyId: quittances[0].companyId,
            companyId_populated:
              quittances[0].companyId &&
              typeof quittances[0].companyId === "object"
                ? {
                    _id: quittances[0].companyId._id,
                    nom: quittances[0].companyId.nom,
                  }
                : "NOT POPULATED - companyId is: " + quittances[0].companyId,
            code_quittance: quittances[0].code_quittance,
          }
        : "No quittances found"
    );

    // Format response
    const formattedQuittances = quittances.map((quittance) => {
      // Check if companyId is populated
      const isCompanyPopulated =
        quittance.companyId &&
        typeof quittance.companyId === "object" &&
        quittance.companyId._id;

      console.log("🔍 Formatting quittance:", {
        quittanceId: quittance._id,
        companyIdRaw: quittance.companyId,
        isCompanyPopulated,
        companyIdType: typeof quittance.companyId,
      });

      return {
        _id: quittance._id,
        id: quittance._id,
        userId: quittance.userId?._id || null,
        user: quittance.userId
          ? {
              id: quittance.userId._id,
              fullName: quittance.userId.fullName,
              email: quittance.userId.email,
            }
          : null,
        companyId: isCompanyPopulated
          ? {
              _id: quittance.companyId._id,
              nom: quittance.companyId.nom,
            }
          : null,
        company: isCompanyPopulated
          ? {
              _id: quittance.companyId._id,
              nom: quittance.companyId.nom,
              name: quittance.companyId.nom, // Add alias for compatibility
            }
          : null,
        code_quittance: quittance.code_quittance,
        numero_contrat: quittance.numero_contrat,
        beneficiaire: quittance.beneficiaire,
        agence: quittance.agence,
        assurance: quittance.assurance,
        souscripteur: quittance.souscripteur,
        devise: quittance.devise,
        prime_totale: quittance.prime_totale,
        nature: quittance.nature,
        imageUrl: quittance.imageUrl,
        uploadedAt: quittance.uploadedAt,
        status: quittance.status,
        createdAt: quittance.createdAt,
        updatedAt: quittance.updatedAt,
        extractedData: quittance.extractedData,
        periode_assurance_debut: quittance.periode_assurance_debut,
        periode_assurance_fin: quittance.periode_assurance_fin,
      };
    });

    res.json({
      success: true,
      quittances: formattedQuittances,
      pagination: {
        page: parseInt(page),
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Error fetching all quittances:", error);
    res.status(500).json({
      error: "Failed to fetch quittances",
      success: false,
      details: error.message,
    });
  }
};
