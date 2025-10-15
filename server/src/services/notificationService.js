import Licence from "../models/Licence.js";
import User from "../models/User.js";

class NotificationService {
  static sendToUser(userId, notification) {
    if (global.io) {
      global.io.to(`user-${userId}`).emit("notification", {
        type: notification.type,
        title: notification.title,
        message: notification.message,
        data: notification.data,
        timestamp: new Date(),
      });
    }
  }

  static sendToAll(notification) {
    if (global.io) {
      global.io.emit("notification", {
        type: notification.type,
        title: notification.title,
        message: notification.message,
        data: notification.data,
        timestamp: new Date(),
      });
    }
  }

  // Send notification to users with specific roles
  static async sendToRole(roles, notification) {
    if (!global.io) return;

    try {
      // Find users with the specified roles
      const users = await User.find({
        role: { $in: Array.isArray(roles) ? roles : [roles] },
        isActive: true,
      }).select("_id");

      // Send to each user's room
      users.forEach((user) => {
        global.io.to(`user-${user._id}`).emit("notification", {
          type: notification.type,
          title: notification.title,
          message: notification.message,
          data: notification.data,
          timestamp: new Date(),
        });
      });
    } catch (error) {
      console.error("Error sending role-based notification:", error);
    }
  }

  // Send notification to admin roles (SUPER_ADMIN_ABSHORE and ADMIN_ABSHORE)
  static async sendToAdmins(notification) {
    console.log("=== SENDING ADMIN NOTIFICATION ===");
    console.log("Notification:", notification);

    if (!global.io) {
      console.error("❌ Socket.io not available (global.io is null)");
      return;
    }

    try {
      // Find users with the specified roles
      const users = await User.find({
        role: { $in: ["SUPER_ADMIN_ABSHORE", "ADMIN_ABSHORE"] },
        isActive: true,
      }).select("_id role fullName email");

      console.log(
        `Found ${users.length} admin users:`,
        users.map((u) => ({ id: u._id, role: u.role, name: u.fullName }))
      );

      if (users.length === 0) {
        console.error("❌ No admin users found in database");
        return;
      }

      // Send to each user's room
      users.forEach((user) => {
        const roomName = `user-${user._id}`;
        console.log(
          `Sending to room: ${roomName} for user: ${user.fullName} (${user.role})`
        );
        
        const notificationData = {
          type: notification.type,
          title: notification.title,
          message: notification.message,
          data: notification.data,
          timestamp: new Date(),
        };
        
        console.log("Emitting notification data:", notificationData);
        global.io.to(roomName).emit("notification", notificationData);
      });

      console.log("✅ Admin notification sent successfully");
    } catch (error) {
      console.error("❌ Error sending admin notification:", error);
    }
  }

  // Send notification to company managers
  static async sendToCompanyManagers(notification) {
    await this.sendToRole(
      ["COMPANY_MANAGER", "FINANCE_COMPANY_MANAGER"],
      notification
    );
  }

  // Send notification to agency users
  static async sendToAgencyUsers(notification) {
    await this.sendToRole(["ADMIN_AGENCY", "AGENT"], notification);
  }

  // Send notification to company managers of a specific company
  static async sendToCompanyManagersOfCompany(companyId, notification) {
    console.log("=== SENDING NOTIFICATION TO COMPANY MANAGERS ===");
    console.log("Company ID:", companyId);
    console.log("Notification:", notification);

    if (!global.io) {
      console.error("❌ Socket.io not available (global.io is null)");
      return;
    }

    try {
      // Find company managers of the specific company
      const companyManagers = await User.find({
        role: "COMPANY_MANAGER",
        company: companyId,
        isActive: true,
      }).select("_id role fullName email");

      console.log(
        `Found ${companyManagers.length} company managers:`,
        companyManagers.map((u) => ({
          id: u._id,
          role: u.role,
          name: u.fullName,
        }))
      );

      // Send to each company manager's room
      companyManagers.forEach((user) => {
        const roomName = `user-${user._id}`;
        console.log(
          `Sending to room: ${roomName} for company manager: ${user.fullName}`
        );
        global.io.to(roomName).emit("notification", {
          type: notification.type,
          title: notification.title,
          message: notification.message,
          data: notification.data,
          timestamp: new Date(),
        });
      });

      console.log("✅ Company manager notifications sent successfully");
    } catch (error) {
      console.error("❌ Error sending company manager notifications:", error);
    }
  }

  // Send notification to finance managers of a specific company
  static async sendToFinanceManagersOfCompany(companyId, notification) {
    console.log("=== SENDING NOTIFICATION TO FINANCE MANAGERS ===");
    console.log("Company ID:", companyId);
    console.log("Notification:", notification);

    if (!global.io) {
      console.error("❌ Socket.io not available (global.io is null)");
      return;
    }

    try {
      // Find finance managers of the specific company
      const financeManagers = await User.find({
        role: "FINANCE_COMPANY_MANAGER",
        company: companyId,
        isActive: true,
      }).select("_id role fullName email");

      console.log(
        `Found ${financeManagers.length} finance managers:`,
        financeManagers.map((u) => ({
          id: u._id,
          role: u.role,
          name: u.fullName,
        }))
      );

      // Send to each finance manager's room
      financeManagers.forEach((user) => {
        const roomName = `user-${user._id}`;
        console.log(
          `Sending to room: ${roomName} for finance manager: ${user.fullName}`
        );
        global.io.to(roomName).emit("notification", {
          type: notification.type,
          title: notification.title,
          message: notification.message,
          data: notification.data,
          timestamp: new Date(),
        });
      });

      console.log("✅ Finance manager notifications sent successfully");
    } catch (error) {
      console.error("❌ Error sending finance manager notifications:", error);
    }
  }

  // Send notification to both company managers and finance managers of a specific company
  static async sendToCompanyManagersAndFinanceManagers(
    companyId,
    notification
  ) {
    await this.sendToCompanyManagersOfCompany(companyId, notification);
    await this.sendToFinanceManagersOfCompany(companyId, notification);
  }

  static async notifyNewLicenceRequest(demandeLicence) {
    const notification = {
      type: "info",
      title: "Nouvelle demande de licence",
      message: `Nouvelle demande de licence reçue de ${demandeLicence.company_name}`,
      data: {
        demandeId: demandeLicence._id,
        companyName: demandeLicence.company_name,
        type: demandeLicence.type,
      },
    };

    // Send to admins only (not to all users)
    await this.sendToAdmins(notification);
  }

  static async notifyLicenceCreated(licence) {
    const notification = {
      type: "success",
      title: "Nouvelle licence créée",
      message: `Une nouvelle licence ${licence.type} a été créée pour votre entreprise`,
      data: {
        licenceId: licence._id,
        type: licence.type,
        status: licence.status,
        companyId: licence.mongo_company_id,
        price: licence.price,
        startDate: licence.start_date,
        endDate: licence.end_date,
      },
    };

    // Send to company managers and finance managers of the specific company
    if (licence.mongo_company_id) {
      await this.sendToCompanyManagersAndFinanceManagers(
        licence.mongo_company_id,
        notification
      );
    }
  }

  static async notifyLicenceStatusUpdate(licence) {
    const notification = {
      type:
        licence.status === "active"
          ? "success"
          : licence.status === "expired"
          ? "error"
          : "info",
      title: "Statut de licence mis à jour",
      message: `La licence ${licence.type} a été ${licence.status}`,
      data: {
        licenceId: licence._id,
        type: licence.type,
        status: licence.status,
        companyId: licence.mongo_company_id,
      },
    };

    // Send to company managers and finance managers of the specific company
    if (licence.mongo_company_id) {
      await this.sendToCompanyManagersAndFinanceManagers(
        licence.mongo_company_id,
        notification
      );
    }
  }

  static async notifyPaymentReceived(paiement) {
    const licence = await Licence.findById(paiement.licence_id);

    const notification = {
      type: "success",
      title: "Paiement reçu",
      message: `Paiement de ${paiement.montant}€ reçu pour la licence ${
        licence?.type || "N/A"
      }`,
      data: {
        paiementId: paiement._id,
        montant: paiement.montant,
        licenceId: paiement.licence_id,
        status: paiement.status,
      },
    };

    if (licence?.mongo_company_id) {
      this.sendToUser(licence.mongo_company_id, notification);
    }
  }

  static async notifyLicenceExpired(licence) {
    const notification = {
      type: "error",
      title: "Licence expirée",
      message: `Votre licence ${licence.type} a expiré`,
      data: {
        licenceId: licence._id,
        type: licence.type,
        companyId: licence.mongo_company_id,
      },
    };

    if (licence.mongo_company_id) {
      this.sendToUser(licence.mongo_company_id, notification);
    }
  }

  // Notification de licence bientôt expirée
  static async notifyLicenceExpiringSoon(licence) {
    const notification = {
      type: "warning",
      title: "Licence expirant bientôt",
      message: `Votre licence ${licence.type} expire dans 7 jours`,
      data: {
        licenceId: licence._id,
        type: licence.type,
        companyId: licence.mongo_company_id,
        expiryDate: licence.end_date,
      },
    };

    // Envoyer à l'utilisateur concerné
    if (licence.mongo_company_id) {
      this.sendToUser(licence.mongo_company_id, notification);
    }
  }

  // Notification de nouvel email reçu
  static async notifyEmailReceived(userId, emailData) {
    const notification = {
      type: "info",
      title: "Nouvel email reçu",
      message: `Nouvel email de ${emailData.from}: ${emailData.subject}`,
      data: {
        emailId: emailData.emailId,
        from: emailData.from,
        subject: emailData.subject,
      },
    };

    this.sendToUser(userId, notification);
  }

  // Notification d'email envoyé
  static async notifyEmailSent(userId, emailData) {
    const notification = {
      type: "success",
      title: "Email envoyé",
      message: `Votre email "${emailData.subject}" a été envoyé avec succès`,
      data: {
        emailId: emailData.emailId,
        subject: emailData.subject,
        to: emailData.to,
      },
    };

    this.sendToUser(userId, notification);
  }

  // Notification d'email supprimé
  static async notifyEmailDeleted(userId, emailData) {
    const notification = {
      type: "info",
      title: "Email supprimé",
      message: `L'email "${emailData.subject}" a été déplacé vers la corbeille`,
      data: {
        emailId: emailData.emailId,
        subject: emailData.subject,
      },
    };

    this.sendToUser(userId, notification);
  }
}

export default NotificationService;
