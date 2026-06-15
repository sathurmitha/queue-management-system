export const whatsappService = {
  sendMessage: async (phoneNumber: string, message: string) => {
    try {
      if (!phoneNumber) return false;

      // Make a request to the local whatsapp-web.js standalone server
      const response = await fetch("http://localhost:3001/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber,
          message,
        }),
      });

      const data = await response.json();
      
      if (!response.ok || !data.success) {
        console.error("Local WhatsApp Server Error:", data.error);
        return false;
      }

      console.log(`WhatsApp message sent successfully via local server to ${phoneNumber}`);
      return true;
    } catch (error) {
      console.error("Failed to connect to local WhatsApp server. Is it running? Error:", error);
      return false;
    }
  },
};
