// Send message with auto-fallback (JavaScript)
const sendMessage = async () => {
  const response = await fetch('https://smsapiph.onrender.com/api/v1/send/sms', {
    method: 'POST',
    headers: {
      'x-api-key': 'sk-2b106yka7prkigtb1stortq9uyvzw5vc',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      recipient: '+639#########',
      message: 'Your verification code is 123456'
    })
  });

  // Intelligent fallback:
  // 1. Try SMS
  // 2. If SMS fails → Try Email
  // 3. If Email fails → Send Push Notification
  
  const data = await response.json();
};