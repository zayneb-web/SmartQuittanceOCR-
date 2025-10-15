import mongoose from "mongoose";

const emailSchema = new mongoose.Schema(
  {
    from_email: {
      type: String,
      required: true,
      trim: true,
    },
    to_email: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    is_read: {
      type: Boolean,
      default: false,
    },
    folder: {
      type: String,
      enum: ["inbox", "sent", "draft", "trash", "spam"],
      default: "inbox",
    },
    attachments: [
      {
        filename: String,
        path: String,
        contentType: String,
        size: Number,
      },
    ],
    priority: {
      type: String,
      enum: ["low", "normal", "high"],
      default: "normal",
    },
    labels: [
      {
        type: String,
        trim: true,
      },
    ],
    thread_id: {
      type: String,
      default: null,
    },
    reply_to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Email",
      default: null,
    },
    forwarded_from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Email",
      default: null,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    company_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      default: null,
    },
    agency_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agency",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour améliorer les performances
emailSchema.index({ user_id: 1, folder: 1, created_at: -1 });
emailSchema.index({ to_email: 1 });
emailSchema.index({ from_email: 1 });
emailSchema.index({ thread_id: 1 });

// Méthodes statiques
emailSchema.statics.findByUserAndFolder = function (userId, folder) {
  return this.find({ user_id: userId, folder: folder }).sort({
    created_at: -1,
  });
};

emailSchema.statics.findUnreadByUser = function (userId) {
  return this.find({ user_id: userId, is_read: false }).sort({
    created_at: -1,
  });
};

emailSchema.statics.markAsRead = function (emailId) {
  return this.findByIdAndUpdate(emailId, { is_read: true }, { new: true });
};

emailSchema.statics.moveToFolder = function (emailId, folder) {
  return this.findByIdAndUpdate(emailId, { folder: folder }, { new: true });
};

// Méthodes d'instance
emailSchema.methods.reply = function (replyContent, userId) {
  return new this.constructor({
    from_email: this.to_email,
    to_email: this.from_email,
    subject: `Re: ${this.subject}`,
    content: replyContent,
    user_id: userId,
    reply_to: this._id,
    thread_id: this.thread_id || this._id,
    folder: "sent",
  });
};

// Méthode pour vérifier si l'utilisateur peut accéder à cet email
emailSchema.methods.canAccess = function (user, action = "read") {
  // Les SUPER_ADMIN_ABSHORE et ADMIN_ABSHORE peuvent accéder à tous les emails
  if (["SUPER_ADMIN_ABSHORE", "ADMIN_ABSHORE"].includes(user.role)) {
    return true;
  }

  // Les autres rôles ne peuvent accéder qu'à leurs propres emails
  return this.user_id.toString() === user._id.toString();
};

// Méthode pour vérifier si l'utilisateur peut modifier cet email
emailSchema.methods.canModify = function (user) {
  return this.canAccess(user, "update");
};

// Méthode pour vérifier si l'utilisateur peut supprimer cet email
emailSchema.methods.canDelete = function (user) {
  return this.canAccess(user, "delete");
};

emailSchema.methods.forward = function (forwardTo, userId) {
  return new this.constructor({
    from_email: this.from_email,
    to_email: forwardTo,
    subject: `Fwd: ${this.subject}`,
    content: this.content,
    user_id: userId,
    forwarded_from: this._id,
    folder: "sent",
  });
};

const Email = mongoose.model("Email", emailSchema);

export default Email;
