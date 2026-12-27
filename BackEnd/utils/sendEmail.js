// Mã hóa base64url theo yêu cầu của Gmail API
const encodeBase64Url = (str) =>
  Buffer.from(str, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

// Đổi refresh token lấy access token mới mỗi lần gửi mail
const getAccessToken = async () => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GMAIL_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Thiếu biến môi trường GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET hoặc GMAIL_REFRESH_TOKEN"
    );
  }

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  const data = await response.json();
  if (!response.ok || !data.access_token) {
    throw new Error(`Lỗi lấy access token Gmail: ${JSON.stringify(data)}`);
  }

  return data.access_token;
};

// Hàm gửi email qua Gmail REST API (HTTPS cổng 443 - không bị Render Free chặn)
exports.sendEmail = async (to, subject, text) => {
  const senderEmail = process.env.EMAIL_USER;
  if (!senderEmail) {
    throw new Error("Thiếu biến môi trường EMAIL_USER");
  }

  const accessToken = await getAccessToken();

  // Mã hóa tiêu đề tiếng Việt theo chuẩn RFC 2047 để không bị lỗi font
  const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;

  const rawMessage = [
    `From: LOOP <${senderEmail}>`,
    `To: ${to}`,
    `Subject: ${encodedSubject}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(text, "utf8").toString("base64"),
  ].join("\r\n");

  const response = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        raw: encodeBase64Url(rawMessage),
      }),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      `Gmail API error (${response.status}): ${JSON.stringify(data)}`
    );
  }

  return data;
};