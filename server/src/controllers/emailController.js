import emailService from "../services/emailmanagerService.js";
import Email from "../models/Email.js";
import Activity from "../models/Activity.js";
import ac from "../config/accessControl.js";

// Envoyer un email
export const sendEmail = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).create("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission d'envoyer des emails",
      });
    }

    const {
      to,
      subject,
      content,
      attachments = [],
      priority = "normal",
    } = req.body;
    const userId = req.user._id;
    const from = req.user.email; // Always use the connected user's email

    if (!to || !subject || !content) {
      return res.status(400).json({
        success: false,
        message: "Les champs 'to', 'subject' et 'content' sont requis",
      });
    }

    const result = await emailService.sendEmail({
      from, // Use the connected user's email
      to,
      subject,
      content,
      userId,
      attachments,
      priority,
    });

    // Enregistrer l'activité
    try {
      const activity = new Activity({
        type: "email_sent",
        description: `Email envoyé à ${to}: ${subject}`,
        performedBy: {
          _id: req.user._id,
          fullName: req.user.fullName,
        },
      });
      await activity.save();
    } catch (activityError) {
      console.warn(
        "Erreur lors de l'enregistrement de l'activité:",
        activityError
      );
    }

    res.status(201).json({
      success: true,
      message: "Email envoyé avec succès",
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors de l'envoi de l'email:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Recevoir un email (simulation)
export const receiveEmail = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).create("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de recevoir des emails",
      });
    }

    const { from, to, subject, content, attachments = [] } = req.body;
    const userId = req.user._id;

    if (!from || !to || !subject || !content) {
      return res.status(400).json({
        success: false,
        message: "Les champs 'from', 'to', 'subject' et 'content' sont requis",
      });
    }

    const result = await emailService.receiveEmail({
      from,
      to,
      subject,
      content,
      userId,
      attachments,
    });

    res.status(201).json({
      success: true,
      message: "Email reçu avec succès",
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors de la réception de l'email:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Obtenir les emails par dossier
export const getEmailsByFolder = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).read("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de lire les emails",
      });
    }

    const { folder = "inbox" } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user._id;

    const result = await emailService.getEmailsByFolder(
      userId,
      folder,
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des emails:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Obtenir les emails non lus
export const getUnreadEmails = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).read("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de lire les emails",
      });
    }

    const { page = 1, limit = 20 } = req.query;
    const userId = req.user._id;

    const result = await emailService.getUnreadEmails(
      userId,
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des emails non lus:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Marquer un email comme lu
export const markAsRead = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).update("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de modifier les emails",
      });
    }

    const { emailId } = req.params;
    const userId = req.user._id;

    const result = await emailService.markAsRead(emailId, userId);

    res.status(200).json({
      success: true,
      message: "Email marqué comme lu",
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors du marquage comme lu:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Déplacer un email vers un dossier
export const moveToFolder = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).update("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de modifier les emails",
      });
    }

    const { emailId } = req.params;
    const { folder } = req.body;
    const userId = req.user._id;

    if (!folder) {
      return res.status(400).json({
        success: false,
        message: "Le champ 'folder' est requis",
      });
    }

    const result = await emailService.moveToFolder(emailId, folder, userId);

    res.status(200).json({
      success: true,
      message: `Email déplacé vers ${folder}`,
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors du déplacement de l'email:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Répondre à un email
export const replyToEmail = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).create("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission d'envoyer des emails",
      });
    }

    const { emailId } = req.params;
    const { content } = req.body;
    const userId = req.user._id;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Le champ 'content' est requis",
      });
    }

    const result = await emailService.replyToEmail(emailId, content, userId);

    // Enregistrer l'activité
    const activity = new Activity({
      type: "email_replied",
      description: `Réponse envoyée à l'email ${emailId}`,
      performedBy: {
        _id: req.user._id,
        fullName: req.user.fullName,
      },
    });
    await activity.save();

    res.status(200).json({
      success: true,
      message: "Réponse envoyée avec succès",
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors de la réponse à l'email:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Transférer un email
export const forwardEmail = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).create("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission d'envoyer des emails",
      });
    }

    const { emailId } = req.params;
    const { forwardTo } = req.body;
    const userId = req.user._id;

    if (!forwardTo) {
      return res.status(400).json({
        success: false,
        message: "Le champ 'forwardTo' est requis",
      });
    }

    const result = await emailService.forwardEmail(emailId, forwardTo, userId);

    // Enregistrer l'activité
    const activity = new Activity({
      type: "email_forwarded",
      description: `Email transféré à ${forwardTo}`,
      performedBy: {
        _id: req.user._id,
        fullName: req.user.fullName,
      },
    });
    await activity.save();

    res.status(200).json({
      success: true,
      message: "Email transféré avec succès",
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors du transfert de l'email:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Rechercher des emails
export const searchEmails = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).read("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de lire les emails",
      });
    }

    const { query } = req.query;
    const { folder } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user._id;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Le paramètre 'query' est requis",
      });
    }

    const result = await emailService.searchEmails(
      userId,
      query,
      folder || null,
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Erreur lors de la recherche d'emails:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Obtenir un email par ID
export const getEmailById = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).read("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de lire les emails",
      });
    }

    const { emailId } = req.params;
    const userId = req.user._id;

    const email = await Email.findById(emailId)
      .populate("reply_to", "subject from_email content")
      .populate("forwarded_from", "subject from_email content");

    if (!email) {
      return res.status(404).json({
        success: false,
        message: "Email non trouvé",
      });
    }

    // Vérifier la propriété de l'email selon les permissions
    const canReadAny = ac.can(req.user.role).readAny("email").granted;
    const canReadOwn = ac.can(req.user.role).readOwn("email").granted;

    if (
      !canReadAny &&
      canReadOwn &&
      email.user_id.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Vous n'êtes pas autorisé à accéder à cet email",
      });
    }

    res.status(200).json({
      success: true,
      data: email,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération de l'email:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Supprimer un email
export const deleteEmail = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).delete("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de supprimer les emails",
      });
    }

    const { emailId } = req.params;
    const userId = req.user._id;

    const email = await Email.findById(emailId);

    if (!email) {
      return res.status(404).json({
        success: false,
        message: "Email non trouvé",
      });
    }

    // Vérifier la propriété de l'email selon les permissions
    const canDeleteAny = ac.can(req.user.role).deleteAny("email").granted;
    const canDeleteOwn = ac.can(req.user.role).deleteOwn("email").granted;

    if (
      !canDeleteAny &&
      canDeleteOwn &&
      email.user_id.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Vous n'êtes pas autorisé à supprimer cet email",
      });
    }

    // Déplacer vers la corbeille au lieu de supprimer définitivement
    await emailService.moveToFolder(emailId, "trash", userId);

    res.status(200).json({
      success: true,
      message: "Email déplacé vers la corbeille",
    });
  } catch (error) {
    console.error("Erreur lors de la suppression de l'email:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Obtenir les emails par utilisateur
export const getEmailsByUser = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).read("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de lire les emails",
      });
    }

    const { userId } = req.params;
    const { page = 1, limit = 20, folder } = req.query;
    const currentUserId = req.user._id;

    // Vérifier si l'utilisateur peut voir les emails d'autres utilisateurs
    const canReadAny = ac.can(req.user.role).readAny("email").granted;
    const canReadOwn = ac.can(req.user.role).readOwn("email").granted;

    // Si l'utilisateur ne peut lire que ses propres emails, vérifier l'ID
    if (!canReadAny && canReadOwn && userId !== currentUserId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Vous n'êtes autorisé à voir que vos propres emails",
      });
    }

    // Construire le filtre
    let filter = { user_id: userId };
    if (folder && folder !== "all") {
      filter.folder = folder;
    }

    // Calculer la pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Récupérer les emails avec pagination
    const emails = await Email.find(filter)
      .populate("reply_to", "subject from_email content")
      .populate("forwarded_from", "subject from_email content")
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Compter le total d'emails
    const total = await Email.countDocuments(filter);

    // Calculer les métadonnées de pagination
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.status(200).json({
      success: true,
      data: {
        emails,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalEmails: total,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des emails par utilisateur:",
      error
    );
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Obtenir les statistiques des emails
export const getEmailStats = async (req, res) => {
  try {
    // Vérifier les permissions
    if (!ac.can(req.user.role).read("email").granted) {
      return res.status(403).json({
        success: false,
        message:
          "Accès refusé : Vous n'avez pas la permission de lire les emails",
      });
    }

    const userId = req.user._id;

    const stats = await Email.aggregate([
      { $match: { user_id: userId } },
      {
        $group: {
          _id: "$folder",
          count: { $sum: 1 },
          unread: {
            $sum: { $cond: [{ $eq: ["$is_read", false] }, 1, 0] },
          },
        },
      },
    ]);

    const totalEmails = await Email.countDocuments({ user_id: userId });
    const unreadEmails = await Email.countDocuments({
      user_id: userId,
      is_read: false,
    });

    res.status(200).json({
      success: true,
      data: {
        stats,
        total: totalEmails,
        unread: unreadEmails,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des statistiques:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
