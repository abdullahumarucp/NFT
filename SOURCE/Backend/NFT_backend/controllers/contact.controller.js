import { Contact } from "../models/contact.model.js";
import { asynchandler } from '../utils/asynchandler.js';
import { apierror } from '../utils/apierror.js';
import { apiresponse } from '../utils/responsehandler.js';

export const createContact = asynchandler(async (req, res) => {
    const { name, email, subject, message } = req.body;
    const userEmail = req.user?.email;
    const userName = req.user?.fullname;

    if (!subject || !message) {
        throw new apierror(400, "Subject and message are required");
    }

    // Use authenticated user's data if available, otherwise use request body
    const contactEmail = userEmail || email;
    const contactName = userName || name;

    if (!contactEmail) {
        throw new apierror(400, "Email is required");
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
        throw new apierror(400, "Invalid email format");
    }

    const contact = await Contact.create({
        name: contactName,
        email: contactEmail,
        subject,
        message
    });

    return res.status(201).json(
        new apiresponse(201, contact, "Contact message sent successfully")
    );
});

export const getAllContacts = asynchandler(async (req, res) => {
    const contacts = await Contact.find()
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new apiresponse(200, contacts, "All contact messages fetched successfully")
    );
});

export const getContactById = asynchandler(async (req, res) => {
    const { id } = req.params;

    const contact = await Contact.findById(id);

    if (!contact) {
        throw new apierror(404, "Contact message not found");
    }

    return res.status(200).json(
        new apiresponse(200, contact, "Contact message fetched successfully")
    );
});

export const updateContactStatus = asynchandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'read', 'replied'].includes(status)) {
        throw new apierror(400, "Invalid status value");
    }

    const contact = await Contact.findById(id);

    if (!contact) {
        throw new apierror(404, "Contact message not found");
    }

    contact.status = status;
    await contact.save();

    return res.status(200).json(
        new apiresponse(200, contact, "Contact status updated successfully")
    );
});

export const deleteContact = asynchandler(async (req, res) => {
    const { id } = req.params;

    const contact = await Contact.findById(id);

    if (!contact) {
        throw new apierror(404, "Contact message not found");
    }

    await Contact.findByIdAndDelete(id);

    return res.status(200).json(
        new apiresponse(200, {}, "Contact message deleted successfully")
    );
});

export const getContactsByStatus = asynchandler(async (req, res) => {
    const { status } = req.params;

    if (!['pending', 'read', 'replied'].includes(status)) {
        throw new apierror(400, "Invalid status value");
    }

    const contacts = await Contact.find({ status })
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new apiresponse(200, contacts, `All ${status} contact messages fetched successfully`)
    );
}); 