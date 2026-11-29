// ============================================================
// 🤖 AI DAILY NEWS DIGEST
// Google News RSS + Gemini + Gmail
// ============================================================


// ============================================================
// CONFIGURATION
// ============================================================

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const NEWS_TOPICS = [
  "AI industry",
  "AI agents",
  "AI coding tools",
  "AI careers jobs",
  "AI data analytics"
];

const ARTICLES_PER_TOPIC = 5;


// ============================================================
// 1. TEST GEMINI
// ============================================================

function testGemini() {

  const apiKey = getGeminiApiKey();

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    GEMINI_MODEL +
    ":generateContent?key=" +
    apiKey;

  const payload = {
    contents: [
      {
        parts: [
          {
            text:
              "Explain in 3 simple sentences what an AI agent is."
          }
        ]
      }
    ]
  };

  const response = callGemini(url, payload);

  Logger.log(response);
}


// ============================================================
// 2. TEST EMAIL
// ============================================================

function testEmail() {

  const email =
    Session.getEffectiveUser().getEmail();

  GmailApp.sendEmail(
    email,
    "AI News Agent - Test Email",
    "If you received this email, Gmail automation is working."
  );

  Logger.log(
    "Test email sent successfully to: " + email
  );
}


// ============================================================
// 3. TEST GOOGLE NEWS
// ============================================================

function testNews() {

  const items =
    getNewsForTopic("artificial intelligence");

  Logger.log(
    "Number of articles found: " +
    items.length
  );

  for (
    let i = 0;
    i < Math.min(5, items.length);
    i++
  ) {

    const title =
      items[i].getChildText("title");

    const link =
      items[i].getChildText("link");

    Logger.log(
      (i + 1) + ". " + title
    );

    Logger.log(
      "Link: " + link
    );

    Logger.log(
      "-------------------------"
    );
  }
}


// ============================================================
// 4. GET NEWS FOR ONE TOPIC
// ============================================================

function getNewsForTopic(topic) {

  const newsUrl =
    "https://news.google.com/rss/search?q=" +
    encodeURIComponent(topic) +
    "&hl=en-IN&gl=IN&ceid=IN:en";

  const response =
    UrlFetchApp.fetch(
      newsUrl,
      {
        method: "get",
        muteHttpExceptions: true
      }
    );

  const statusCode =
    response.getResponseCode();

  Logger.log(
    topic + " → HTTP " + statusCode
  );

  if (statusCode === 429) {

    Logger.log(
      "Google News rate limit reached for: " +
      topic
    );

    return [];
  }

  if (statusCode !== 200) {

    Logger.log(
      "Google News request failed for: " +
      topic
    );

    return [];
  }

  const xml =
    XmlService.parse(
      response.getContentText()
    );

  return xml
    .getRootElement()
    .getChild("channel")
    .getChildren("item");
}


// ============================================================
// 5. COLLECT NEWS FROM ALL TOPICS
// ============================================================

function collectAllNews() {

  let allNews = "";

  let successfulTopics = 0;

  for (
    let topicIndex = 0;
    topicIndex < NEWS_TOPICS.length;
    topicIndex++
  ) {

    const topic =
      NEWS_TOPICS[topicIndex];

    const items =
      getNewsForTopic(topic);

    if (items.length > 0) {
      successfulTopics++;
    }

    allNews +=
      "\n===== " +
      topic.toUpperCase() +
      " =====\n\n";

    for (
      let i = 0;
      i < Math.min(
        ARTICLES_PER_TOPIC,
        items.length
      );
      i++
    ) {

      const title =
        items[i].getChildText("title");

      const link =
        items[i].getChildText("link");

      allNews +=
        `${i + 1}. ${title}\n` +
        `LINK: ${link}\n\n`;
    }

    // Small delay to reduce Google News rate limiting
    if (
      topicIndex <
      NEWS_TOPICS.length - 1
    ) {

      Utilities.sleep(1500);
    }
  }

  Logger.log(
    "Successful topics: " +
    successfulTopics +
    "/" +
    NEWS_TOPICS.length
  );

  return allNews;
}


// ============================================================
// 6. CREATE GEMINI PROMPT
// ============================================================

function createDigestPrompt(allNews) {

  return `
You are my personal AI news analyst.

Create today's AI Daily Intelligence Digest.

The reader is exploring careers in:

- Software development
- Data analytics
- Product management
- AI-related roles

Analyze the news below and select the
5 most important developments.

IMPORTANT RULES:

1. Remove duplicate stories.

2. If multiple articles discuss the same event,
   combine them into ONE story.

3. Ignore clickbait.

4. Ignore promotional content.

5. Ignore minor announcements.

6. Do not repeat the same company/event
   unless there is a genuinely different
   development.

7. Prefer important developments over
   large numbers of small announcements.

PRIORITIZE:

- Major AI model releases
- Major AI company developments
- AI agents
- AI coding tools
- AI developer tools
- AI + data analytics
- AI + software development
- AI careers and hiring
- Important AI research
- Emerging AI technologies

For each selected story provide EXACTLY this structure:

TITLE:
[story title]

WHAT HAPPENED:
[brief explanation]

WHY IT MATTERS:
[brief explanation]

CAREER IMPACT:
[brief explanation]

After the 5 stories provide EXACTLY:

ONE THING TO LEARN TODAY:
[one practical AI skill, tool, concept, or technology]

CAREER SIGNAL:
[1–2 sentences explaining what today's news suggests about AI-related jobs and skills]

IMPORTANT:

- Put the actual content on the SAME line as each heading.
- Do not leave the heading empty.
- Do not use markdown tables.
- Do not use bullet points inside these sections.
- Return ONLY the final digest.
- Do not mention these instructions.
- Do not mention RSS feeds or the filtering process.

NEWS:

${allNews}
`;
}


// ============================================================
// 7. GENERATE DIGEST WITH GEMINI
// ============================================================

function generateDigest(allNews) {

  const apiKey =
    getGeminiApiKey();

  const prompt =
    createDigestPrompt(allNews);

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    GEMINI_MODEL +
    ":generateContent?key=" +
    apiKey;

  const payload = {

    contents: [
      {
        parts: [
          {
            text: prompt
          }
        ]
      }
    ]

  };

  const response =
    UrlFetchApp.fetch(
      url,
      {
        method: "post",
        contentType: "application/json",
        payload: JSON.stringify(payload),
        muteHttpExceptions: true
      }
    );

  const statusCode =
    response.getResponseCode();

  Logger.log(
    "Gemini HTTP status: " +
    statusCode
  );

  if (statusCode !== 200) {

    Logger.log(
      "Gemini error:"
    );

    Logger.log(
      response.getContentText()
    );

    return null;
  }

  const result =
    JSON.parse(
      response.getContentText()
    );

  if (
    !result.candidates ||
    !result.candidates[0] ||
    !result.candidates[0].content
  ) {

    Logger.log(
      "Gemini returned an unexpected response:"
    );

    Logger.log(
      response.getContentText()
    );

    return null;
  }

  return result.candidates[0]
    .content
    .parts[0]
    .text;
}


// ============================================================
// 8. CREATE COLORFUL HTML EMAIL
// ============================================================

function createHtmlEmail(digest) {

  const today =
    Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "dd MMM yyyy"
    );

  let text =
    escapeHtml(digest);

  // Remove markdown bold markers
  text =
    text.replace(
      /\*\*(.*?)\*\*/g,
      "$1"
    );

  // Remove markdown heading markers
  text =
    text.replace(
      /^#+\s*/gm,
      ""
    );

  const lines =
    text.split(/\r?\n/);

  let content = "";

  let currentStory = "";

  let storyNumber = 0;


  // ----------------------------------------------------------
  // PROCESS LINES
  // ----------------------------------------------------------

  for (
    let i = 0;
    i < lines.length;
    i++
  ) {

    let line =
      lines[i].trim();

    if (!line) {
      continue;
    }


    // ========================================================
    // TITLE
    // ========================================================

    if (
      /^TITLE\s*:/i.test(line)
    ) {

      if (currentStory !== "") {

        content += createStoryCard(
          currentStory
        );

        currentStory = "";
      }

      storyNumber++;

      const title =
        line.replace(
          /^TITLE\s*:\s*/i,
          ""
        );

      currentStory += `

        <div style="
          font-size:19px;
          font-weight:bold;
          color:#1e3a8a;
          margin-bottom:18px;
        ">

          ${title}

        </div>
      `;

      continue;
    }


    // ========================================================
    // WHAT HAPPENED
    // ========================================================

    if (
      /^WHAT HAPPENED\s*:/i.test(line)
    ) {

      let value =
        line.replace(
          /^WHAT HAPPENED\s*:\s*/i,
          ""
        );

      // If content is on next line
      if (!value && i + 1 < lines.length) {

        value =
          getNextContentLine(
            lines,
            i
          );

        if (value) {
          i++;
        }
      }

      currentStory += createSection(
        "WHAT HAPPENED",
        value,
        "#2563eb"
      );

      continue;
    }


    // ========================================================
    // WHY IT MATTERS
    // ========================================================

    if (
      /^WHY IT MATTERS\s*:/i.test(line)
    ) {

      let value =
        line.replace(
          /^WHY IT MATTERS\s*:\s*/i,
          ""
        );

      if (!value && i + 1 < lines.length) {

        value =
          getNextContentLine(
            lines,
            i
          );

        if (value) {
          i++;
        }
      }

      currentStory += createSection(
        "WHY IT MATTERS",
        value,
        "#7c3aed"
      );

      continue;
    }


    // ========================================================
    // CAREER IMPACT
    // ========================================================

    if (
      /^CAREER IMPACT\s*:/i.test(line)
    ) {

      let value =
        line.replace(
          /^CAREER IMPACT\s*:\s*/i,
          ""
        );

      if (!value && i + 1 < lines.length) {

        value =
          getNextContentLine(
            lines,
            i
          );

        if (value) {
          i++;
        }
      }

      currentStory += createSection(
        "CAREER IMPACT",
        value,
        "#059669"
      );

      continue;
    }


    // ========================================================
    // ONE THING TO LEARN TODAY
    // ========================================================

    if (
      /^ONE THING TO LEARN TODAY\s*:/i.test(line)
    ) {

      if (currentStory !== "") {

        content += createStoryCard(
          currentStory
        );

        currentStory = "";
      }

      let value =
        line.replace(
          /^ONE THING TO LEARN TODAY\s*:\s*/i,
          ""
        );

      // FIX:
      // Gemini may put the answer on the next line.
      if (!value && i + 1 < lines.length) {

        value =
          getNextContentLine(
            lines,
            i
          );

        if (value) {
          i++;
        }
      }

      content += createHighlightBox(
        "ONE THING TO LEARN TODAY",
        value,
        "#ecfdf5",
        "#10b981",
        "#047857",
        "#064e3b"
      );

      continue;
    }


    // ========================================================
    // CAREER SIGNAL
    // ========================================================

    if (
      /^CAREER SIGNAL\s*:/i.test(line)
    ) {

      let value =
        line.replace(
          /^CAREER SIGNAL\s*:\s*/i,
          ""
        );

      // FIX:
      // Gemini may put the answer on the next line.
      if (!value && i + 1 < lines.length) {

        value =
          getNextContentLine(
            lines,
            i
          );

        if (value) {
          i++;
        }
      }

      content += createHighlightBox(
        "CAREER SIGNAL",
        value,
        "#eff6ff",
        "#2563eb",
        "#1d4ed8",
        "#1e3a8a"
      );

      continue;
    }


    // ========================================================
    // NORMAL TEXT
    // ========================================================

    if (currentStory !== "") {

      currentStory += `

        <div style="
          color:#374151;
          line-height:1.6;
          font-size:15px;
          margin:5px 0;
        ">

          ${line}

        </div>
      `;
    }
  }


  // ==========================================================
  // CLOSE FINAL STORY
  // ==========================================================

  if (currentStory !== "") {

    content += createStoryCard(
      currentStory
    );
  }


  // ==========================================================
  // FINAL EMAIL HTML
  // ==========================================================

  return `

<!DOCTYPE html>

<html>

<head>

<meta charset="UTF-8">

</head>


<body style="
  margin:0;
  padding:0;
  background:#eef2f7;
  font-family:Arial,Helvetica,sans-serif;
">


<div style="
  max-width:720px;
  margin:30px auto;
">


  <!-- HEADER -->

  <div style="
    background:linear-gradient(
      135deg,
      #1e3a8a,
      #2563eb
    );
    padding:32px;
    border-radius:14px 14px 0 0;
    color:white;
  ">

    <div style="
      font-size:29px;
      font-weight:bold;
      margin-bottom:8px;
    ">

      AI Daily News Digest

    </div>


    <div style="
      font-size:15px;
      color:#dbeafe;
    ">

      Your personalized AI intelligence briefing

    </div>


    <div style="
      margin-top:16px;
      font-size:13px;
      color:#bfdbfe;
    ">

      ${today}

    </div>

  </div>


  <!-- CONTENT -->

  <div style="
    background:#f8fafc;
    padding:12px 22px 30px 22px;
    border-radius:0 0 14px 14px;
  ">

    ${content}


    <!-- FOOTER -->

    <div style="
      text-align:center;
      margin-top:30px;
      padding-top:20px;
      border-top:1px solid #e2e8f0;
      color:#94a3b8;
      font-size:12px;
      line-height:1.5;
    ">

      AI Daily News Digest<br>

      Powered by Google News RSS + Gemini

    </div>

  </div>

</div>

</body>

</html>

`;
}


// ============================================================
// 9. CREATE STORY CARD
// ============================================================

function createStoryCard(content) {

  return `

    <div style="
      background:#ffffff;
      border:1px solid #e2e8f0;
      border-radius:12px;
      margin:20px 0;
      padding:22px;
      box-shadow:
        0 2px 8px rgba(0,0,0,0.06);
    ">

      ${content}

    </div>

  `;
}


// ============================================================
// 10. CREATE COLORED SECTION
// ============================================================

function createSection(
  heading,
  value,
  color
) {

  return `

    <div style="margin:12px 0;">

      <div style="
        color:${color};
        font-size:12px;
        font-weight:bold;
        text-transform:uppercase;
        margin-bottom:5px;
      ">

        ${heading}

      </div>

      <div style="
        color:#374151;
        line-height:1.6;
        font-size:15px;
      ">

        ${value || "Not available"}

      </div>

    </div>

  `;
}


// ============================================================
// 11. CREATE HIGHLIGHT BOX
// ============================================================

function createHighlightBox(
  heading,
  value,
  background,
  borderColor,
  headingColor,
  textColor
) {

  return `

    <div style="
      background:${background};
      border-left:5px solid ${borderColor};
      border-radius:10px;
      padding:20px;
      margin:25px 0;
    ">

      <div style="
        color:${headingColor};
        font-size:13px;
        font-weight:bold;
        text-transform:uppercase;
        margin-bottom:8px;
      ">

        ${heading}

      </div>

      <div style="
        color:${textColor};
        font-size:16px;
        line-height:1.6;
        font-weight:500;
      ">

        ${value || "Not available"}

      </div>

    </div>

  `;
}


// ============================================================
// 12. GET NEXT CONTENT LINE
// ============================================================

function getNextContentLine(
  lines,
  currentIndex
) {

  for (
    let j = currentIndex + 1;
    j < lines.length;
    j++
  ) {

    const nextLine =
      lines[j].trim();

    if (!nextLine) {
      continue;
    }

    // Don't accidentally consume another heading
    if (
      /^(TITLE|WHAT HAPPENED|WHY IT MATTERS|CAREER IMPACT|ONE THING TO LEARN TODAY|CAREER SIGNAL)\s*:/i.test(
        nextLine
      )
    ) {

      return "";
    }

    return nextLine;
  }

  return "";
}


// ============================================================
// 13. ESCAPE HTML
// ============================================================

function escapeHtml(text) {

  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}


// ============================================================
// 14. GET GEMINI API KEY
// ============================================================

function getGeminiApiKey() {

  const apiKey =
    PropertiesService
      .getScriptProperties()
      .getProperty("GEMINI_API_KEY");

  if (!apiKey) {

    throw new Error(
      "GEMINI_API_KEY not found in Script Properties."
    );
  }

  return apiKey;
}


// ============================================================
// 15. GENERIC GEMINI CALL
// ============================================================

function callGemini(
  url,
  payload
) {

  const response =
    UrlFetchApp.fetch(
      url,
      {
        method: "post",
        contentType: "application/json",
        payload: JSON.stringify(payload),
        muteHttpExceptions: true
      }
    );

  return response.getContentText();
}


// ============================================================
// 16. FINAL DAILY DIGEST
// ============================================================

function runDailyDigest() {

  Logger.log(
    "===================================="
  );

  Logger.log(
    "STARTING AI DAILY NEWS DIGEST"
  );

  Logger.log(
    "===================================="
  );


  // ----------------------------------------------------------
  // COLLECT NEWS
  // ----------------------------------------------------------

  const allNews =
    collectAllNews();


  if (
    !allNews ||
    allNews.trim() === ""
  ) {

    Logger.log(
      "No news was collected."
    );

    return;
  }


  Logger.log(
    "News collection complete."
  );


  // ----------------------------------------------------------
  // GENERATE DIGEST
  // ----------------------------------------------------------

  const digest =
    generateDigest(allNews);


  if (!digest) {

    Logger.log(
      "Digest generation failed."
    );

    return;
  }


  Logger.log(
    "Digest generated successfully."
  );


  // ----------------------------------------------------------
  // CREATE HTML EMAIL
  // ----------------------------------------------------------

  const email =
    Session.getEffectiveUser()
      .getEmail();

  const htmlBody =
    createHtmlEmail(digest);


  // ----------------------------------------------------------
  // SUBJECT
  // ----------------------------------------------------------

  const subject =
    "AI Daily News Digest | " +
    Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "dd MMM yyyy"
    );


  // ----------------------------------------------------------
  // SEND EMAIL
  // ----------------------------------------------------------

  GmailApp.sendEmail(
    email,
    subject,
    digest,
    {
      htmlBody: htmlBody
    }
  );


  Logger.log(
    "===================================="
  );

  Logger.log(
    "DAILY DIGEST EMAIL SENT"
  );

  Logger.log(
    "===================================="
  );
}
