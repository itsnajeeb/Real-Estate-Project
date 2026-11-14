
import Contact from "../models/contact.model.js";
import sendEmail from "../utils/sendEmail.js";

export const createContact = async (req, res) => {
    try {
        const { name, email, phone, role, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Name, email and message are required"
            });
        }

        const contact = await Contact.create({
            name,
            email,
            phone,
            role,
            message
        });

        // Notify Admin via Brevo
        const adminEmail = process.env.BREVO_SENDER_EMAIL;

        const adminMessage = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b;">
                <h2 style="color: #0d9488;">New Contact Request</h2>
                <p>You have received a new message from the platform.</p>

                <div style="background: #f8fafc; padding: 20px; border-radius: 10px; border: 1px solid #e2e8f0;">
                    <p><strong>Name:</strong> ${name}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>Phone:</strong> ${phone || "N/A"}</p>
                    <p><strong>Role:</strong> ${role || "N/A"}</p>
                    <p><strong>Message:</strong></p>
                    <p>${message}</p>
                </div>
            </div>
        `;

        if (adminEmail) {
            await sendEmail({
                email: adminEmail,
                name: "Admin",
                subject: "New Contact Request",
                html: adminMessage
            });
        }
        return res.status(201).json({
            success: true,
            message: "Your message has been submitted successfully",
            contact
        });

    } catch (error) {
        console.error("Create Contact Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit contact request",
            error: error.message
        });
    }
};

// Get all contacts for Admin
export const getAllContacts = async (req, res) => {
    try {
        const allContacts = await Contact.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: allContacts.length,
            message: "Contacts fetched successfully",
            allContacts
        });

    } catch (error) {
        console.error("Get All Contacts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch contacts",
            error: error.message
        });
    }
};

