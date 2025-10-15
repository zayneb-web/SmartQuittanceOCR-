import instance from "../api/axiosInstance";

const BASE_URL = "http://localhost:9000/api";

// Service pour gérer les emails
class EmailService {
  // Envoyer un emails
  async sendEmail(emailData) {
    try {
      const response = await instance.post(
        `${BASE_URL}/emails/send`,
        emailData
      );
      return response.data;
    } catch (error) {
      console.error("Erreur envoi emails:", error);
      throw error;
    }
  }

  // Recevoir un emails (simulation)
  async receiveEmail(emailData) {
    try {
      const response = await instance.post(
        `${BASE_URL}/emails/receive`,
        emailData
      );
      return response.data;
    } catch (error) {
      console.error("Erreur réception emails:", error);
      throw error;
    }
  }

  // Obtenir les emails par dossier
  async getEmailsByFolder(folder = "inbox", page = 1, limit = 20) {
    try {
      const response = await instance.get(
        `${BASE_URL}/emails/folder/${folder}?page=${page}&limit=${limit}`
      );
      return response.data;
    } catch (error) {
      console.error("Erreur récupération emails:", error);
      throw error;
    }
  }

  // Obtenir les emails non lus
  async getUnreadEmails(page = 1, limit = 20) {
    try {
      const response = await instance.get(
        `${BASE_URL}/emails/unread?page=${page}&limit=${limit}`
      );
      return response.data;
    } catch (error) {
      console.error("Erreur récupération emails non lus:", error);
      throw error;
    }
  }

  // Marquer un emails comme lu
  async markAsRead(emailId) {
    try {
      const response = await instance.patch(
        `${BASE_URL}/emails/${emailId}/read`
      );
      return response.data;
    } catch (error) {
      console.error("Erreur marquage comme lu:", error);
      throw error;
    }
  }

  // Déplacer un emails vers un dossier
  async moveToFolder(emailId, folder) {
    try {
      const response = await instance.patch(
        `${BASE_URL}/emails/${emailId}/move`,
        { folder }
      );
      return response.data;
    } catch (error) {
      console.error("Erreur déplacement email:", error);
      throw error;
    }
  }

  // Répondre à un email
  async replyToEmail(emailId, content) {
    try {
      const response = await instance.post(
        `${BASE_URL}/emails/${emailId}/reply`,
        { content }
      );
      return response.data;
    } catch (error) {
      console.error("Erreur réponse email:", error);
      throw error;
    }
  }

  // Transférer un email
  async forwardEmail(emailId, forwardTo) {
    try {
      const response = await instance.post(
        `${BASE_URL}/emails/${emailId}/forward`,
        { forwardTo }
      );
      return response.data;
    } catch (error) {
      console.error("Erreur transfert email:", error);
      throw error;
    }
  }

  // Rechercher des email
  async searchEmails(query, folder = null, page = 1, limit = 20) {
    try {
      const folderParam = folder ? `/${folder}` : "";
      const response = await instance.get(
        `${BASE_URL}/emails/search${folderParam}?query=${encodeURIComponent(
          query
        )}&page=${page}&limit=${limit}`
      );
      return response.data;
    } catch (error) {
      console.error("Erreur recherche email:", error);
      throw error;
    }
  }

  // Obtenir un email par ID
  async getEmailById(emailId) {
    try {
      const authUser = localStorage.getItem("authUser");
      let token = null;
      if (authUser) {
        try {
          const userData = JSON.parse(authUser);
          token = userData.accessToken || userData.token;
        } catch (e) {
          console.error("Erreur récupération token:", e);
        }
      }
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await instance.get(`${BASE_URL}/emails/${emailId}`, {
        headers,
      });
      return response.data;
    } catch (error) {
      console.error("Erreur récupération email:", error);
      throw error;
    }
  }

  // Supprimer un email (déplacer vers trash)
  async deleteEmail(emailId) {
    try {
      const response = await instance.delete(`${BASE_URL}/emails/${emailId}`);
      return response.data;
    } catch (error) {
      console.error("Erreur suppression email:", error);
      throw error;
    }
  }

  // Obtenir les statistiques des email
  async getEmailStats() {
    try {
      const response = await instance.get(`${BASE_URL}/emails/stats`);
      return response.data;
    } catch (error) {
      console.error("Erreur récupération stats:", error);
      throw error;
    }
  }

  // Test de réception d'email
  async testEmailReceived() {
    try {
      const response = await instance.post(`${BASE_URL}/emails/test-received`);
      return response.data;
    } catch (error) {
      console.error("Erreur test email:", error);
      throw error;
    }
  }

  // Obtenir les email par utilisateur
  async getEmailsByUser(userId) {
    try {
      const response = await instance.get(`${BASE_URL}/emails/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error("Erreur récupération email:", error);
      throw error;
    }
  }
}

export default new EmailService();
