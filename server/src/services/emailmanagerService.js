import nodemailer from "nodemailer";
import Email from "../models/Email.js";
import NotificationService from "./notificationService.js";

class EmailService {
  constructor() {
    // Configuration SMTP
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || "smtp.gmail.com",
      port: process.env.MAIL_PORT || 587,
      secure: false, // true pour 465, false pour les autres ports
      auth: {
        user: process.env.MAIL_USERNAME,
        pass: process.env.MAIL_PASSWORD,
      },
    });
  }

  // Envoyer un email et le sauvegarder
  async sendEmail(emailData) {
    try {
      const {
        to,
        subject,
        content,
        from,
        userId,
        attachments = [],
        priority = "normal",
      } = emailData;

      // Configuration de l'email
      const mailOptions = {
        from:
          from ||
          process.env.MAIL_FROM_ADDRESS ||
          process.env.MAIL_USERNAME ||
          "noreply@example.com",
        to: to,
        subject: subject,
        html: content,
        attachments: attachments,
        priority: priority,
      };

      // Pour le moment, on ne fait que sauvegarder l'email sans l'envoyer réellement
      // car les variables d'environnement SMTP ne sont pas configurées
      const savedEmail = new Email({
        from_email: mailOptions.from,
        to_email: to,
        subject: subject,
        content: content,
        user_id: userId,
        priority: priority,
        attachments: attachments.map((att) => ({
          filename: att.filename,
          path: att.path,
          contentType: att.contentType,
          size: att.size,
        })),
        folder: "sent",
      });

      await savedEmail.save();

      // Envoyer une notification de nouvel email
      try {
        await NotificationService.sendToUser(userId, {
          type: "email_sent",
          title: "Email envoyé",
          message: `Votre email "${subject}" a été envoyé avec succès`,
          data: {
            emailId: savedEmail._id,
            subject: subject,
            to: to,
          },
        });
      } catch (notificationError) {
        console.warn(
          "Erreur lors de l'envoi de la notification:",
          notificationError
        );
      }

      return {
        success: true,
        messageId: `local_${Date.now()}`, // ID local pour simuler l'envoi
        emailId: savedEmail._id,
      };
    } catch (error) {
      console.error("Erreur lors de l'envoi de l'email:", error);
      throw new Error(`Erreur lors de l'envoi de l'email: ${error.message}`);
    }
  }

  // Recevoir un email (simulation pour les tests)
  async receiveEmail(emailData) {
    try {
      const {
        from,
        to,
        subject,
        content,
        userId,
        attachments = [],
      } = emailData;

      // Sauvegarder l'email reçu
      const receivedEmail = new Email({
        from_email: from,
        to_email: to,
        subject: subject,
        content: content,
        user_id: userId,
        attachments: attachments.map((att) => ({
          filename: att.filename,
          path: att.path,
          contentType: att.contentType,
          size: att.size,
        })),
        folder: "inbox",
        is_read: false,
      });

      await receivedEmail.save();

      // Envoyer une notification de nouvel email reçu
      await NotificationService.sendToUser(userId, {
        type: "email_received",
        title: "Nouvel email reçu",
        message: `Nouvel email de ${from}: ${subject}`,
        data: {
          emailId: receivedEmail._id,
          from: from,
          subject: subject,
        },
      });

      return {
        success: true,
        emailId: receivedEmail._id,
      };
    } catch (error) {
      console.error("Erreur lors de la réception de l'email:", error);
      throw new Error(
        `Erreur lors de la réception de l'email: ${error.message}`
      );
    }
  }

  // Marquer un email comme lu
  async markAsRead(emailId, userId) {
    try {
      const email = await Email.findById(emailId);

      if (!email) {
        throw new Error("Email non trouvé");
      }

      if (email.user_id.toString() !== userId.toString()) {
        throw new Error("Vous n'êtes pas autorisé à modifier cet email");
      }

      const updatedEmail = await Email.markAsRead(emailId);

      return {
        success: true,
        email: updatedEmail,
      };
    } catch (error) {
      console.error("Erreur lors du marquage comme lu:", error);
      throw error;
    }
  }

  // Déplacer un email vers un dossier
  async moveToFolder(emailId, folder, userId) {
    try {
      const email = await Email.findById(emailId);

      if (!email) {
        throw new Error("Email non trouvé");
      }

      if (email.user_id.toString() !== userId.toString()) {
        throw new Error("Vous n'êtes pas autorisé à modifier cet email");
      }

      const validFolders = ["inbox", "sent", "draft", "trash", "spam"];
      if (!validFolders.includes(folder)) {
        throw new Error("Dossier invalide");
      }

      const updatedEmail = await Email.moveToFolder(emailId, folder);

      return {
        success: true,
        email: updatedEmail,
      };
    } catch (error) {
      console.error("Erreur lors du déplacement de l'email:", error);
      throw error;
    }
  }

  // Répondre à un email
  async replyToEmail(emailId, replyContent, userId) {
    try {
      const originalEmail = await Email.findById(emailId);

      if (!originalEmail) {
        throw new Error("Email original non trouvé");
      }

      if (originalEmail.user_id.toString() !== userId.toString()) {
        throw new Error("Vous n'êtes pas autorisé à répondre à cet email");
      }

      // Créer l'email de réponse
      const replyEmail = originalEmail.reply(replyContent, userId);
      await replyEmail.save();

      // Envoyer l'email de réponse
      await this.sendEmail({
        to: originalEmail.from_email,
        subject: replyEmail.subject,
        content: replyEmail.content,
        userId: userId,
      });

      return {
        success: true,
        replyEmailId: replyEmail._id,
      };
    } catch (error) {
      console.error("Erreur lors de la réponse à l'email:", error);
      throw error;
    }
  }

  // Transférer un email
  async forwardEmail(emailId, forwardTo, userId) {
    try {
      const originalEmail = await Email.findById(emailId);

      if (!originalEmail) {
        throw new Error("Email original non trouvé");
      }

      if (originalEmail.user_id.toString() !== userId.toString()) {
        throw new Error("Vous n'êtes pas autorisé à transférer cet email");
      }

      // Créer l'email transféré
      const forwardedEmail = originalEmail.forward(forwardTo, userId);
      await forwardedEmail.save();

      // Envoyer l'email transféré
      await this.sendEmail({
        to: forwardTo,
        subject: forwardedEmail.subject,
        content: forwardedEmail.content,
        userId: userId,
      });

      return {
        success: true,
        forwardedEmailId: forwardedEmail._id,
      };
    } catch (error) {
      console.error("Erreur lors du transfert de l'email:", error);
      throw error;
    }
  }

  // Obtenir les emails d'un utilisateur par dossier
  async getEmailsByFolder(userId, folder, page = 1, limit = 20) {
    try {
      const skip = (page - 1) * limit;

      const emails = await Email.findByUserAndFolder(userId, folder)
        .skip(skip)
        .limit(limit)
        .populate("reply_to", "subject from_email")
        .populate("forwarded_from", "subject from_email");

      const total = await Email.countDocuments({
        user_id: userId,
        folder: folder,
      });

      return {
        emails,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      console.error("Erreur lors de la récupération des emails:", error);
      throw error;
    }
  }

  // Obtenir les emails non lus
  async getUnreadEmails(userId, page = 1, limit = 20) {
    try {
      const skip = (page - 1) * limit;

      const emails = await Email.findUnreadByUser(userId)
        .skip(skip)
        .limit(limit)
        .populate("reply_to", "subject from_email")
        .populate("forwarded_from", "subject from_email");

      const total = await Email.countDocuments({
        user_id: userId,
        is_read: false,
      });

      return {
        emails,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des emails non lus:",
        error
      );
      throw error;
    }
  }

  // Rechercher des emails
  async searchEmails(userId, query, folder = null, page = 1, limit = 20) {
    try {
      const skip = (page - 1) * limit;

      let searchFilter = {
        user_id: userId,
        $or: [
          { subject: { $regex: query, $options: "i" } },
          { content: { $regex: query, $options: "i" } },
          { from_email: { $regex: query, $options: "i" } },
          { to_email: { $regex: query, $options: "i" } },
        ],
      };

      if (folder) {
        searchFilter.folder = folder;
      }

      const emails = await Email.find(searchFilter)
        .skip(skip)
        .limit(limit)
        .sort({ created_at: -1 })
        .populate("reply_to", "subject from_email")
        .populate("forwarded_from", "subject from_email");

      const total = await Email.countDocuments(searchFilter);

      return {
        emails,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      console.error("Erreur lors de la recherche d'emails:", error);
      throw error;
    }
  }
}

export default new EmailService();
