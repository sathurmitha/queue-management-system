const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Initialize WhatsApp Client
const client = new Client({
    authStrategy: new LocalAuth({ dataPath: '../.wwebjs_auth' }),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

let isReady = false;

client.on('qr', (qr) => {
    console.log('\n==================================================');
    console.log('📲 SCAN THIS QR CODE WITH YOUR WHATSAPP TO LOGIN:');
    console.log('==================================================\n');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('\n✅ WhatsApp Web Client is READY!');
    isReady = true;
});

client.on('auth_failure', msg => {
    console.error('\n❌ WhatsApp Authentication failure:', msg);
});

client.on('disconnected', (reason) => {
    console.log('\n🔌 WhatsApp Client was disconnected:', reason);
    isReady = false;
});

client.initialize();

// Express API endpoint for Next.js to call
app.post('/send', async (req, res) => {
    if (!isReady) {
        return res.status(503).json({ success: false, error: 'WhatsApp client is not ready yet. Please scan the QR code.' });
    }

    try {
        const { phoneNumber, message } = req.body;
        
        if (!phoneNumber || !message) {
            return res.status(400).json({ success: false, error: 'Phone number and message are required.' });
        }

        // Format phone number to WhatsApp format (e.g., 919876543210@c.us)
        // Strip out non-numeric characters just in case
        let formattedNumber = phoneNumber.replace(/\D/g, '');
        
        // If it doesn't have a country code, assume it needs one (you might need to adjust this depending on your country)
        // For now, we assume the user enters their full number with country code, e.g. 919876543210
        const chatId = `${formattedNumber}@c.us`;

        console.log(`Sending message to ${chatId}...`);
        
        await client.sendMessage(chatId, message);
        
        console.log(`✅ Message sent successfully to ${phoneNumber}`);
        return res.status(200).json({ success: true, message: 'Sent' });

    } catch (error) {
        console.error('Failed to send message:', error);
        return res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`\n🚀 Local WhatsApp Server running on http://localhost:${PORT}`);
    console.log('Waiting for WhatsApp client to initialize...');
});
