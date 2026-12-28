const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        unique: true // a site name is a subdomain, so it can belong to one user only
    },
    type: {
        type: String,
        enum: ['frontend', 'backend', 'static-site', 'web-service', 'private-service', 'background-worker', 'cron-job', 'database'],
        default: 'frontend'
    },
    url: {
        type: String
    },
    status: {
        type: String,
        enum: ['PENDING', 'QUEUED', 'BUILDING', 'UPLOADING', 'DEPLOYED', 'FAILED'],
        default: 'PENDING'
    },
    lastDeployed: {
        type: Date,
        default: Date.now
    },
    logs: {
        type: [String],
        default: []
    }
}, { timestamps: true });

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
