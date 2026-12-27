import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile,
sendEmailVerification
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = (id) => document.getElementById(id);
const statusEl = $("status");
statusEl.textContent = "JavaScript is running successfully.";
statusEl.textContent = "JavaScript is running successfully.";
const accountInfo = $("accountInfo");
const authView = $("authView");
const dashboardView = $("dashboardView");
const nameInput = $("name");
const emailInput = $("email");
const passwordInput = $("password");

const courses = [
  {
    id: "forex",
    title: "Forex Foundations",
    description: "Currency pairs, pips, lots and market sessions.",
    lessons: [
      ["What is Forex?", `<p>Forex means foreign exchange: the global market where one currency is exchanged for another. A currency pair, such as EUR/USD, shows the value of one currency relative to another.</p><ul><li>The first currency is the base currency.</li><li>The second currency is the quote currency.</li><li>A price tells you how many units of the quote currency are needed for one unit of the base currency.</li></ul><p>Example: if EUR/USD is 1.1000, one euro is quoted at 1.10 US dollars. This is an example for learning, not a trading signal.</p>`],
      ["Currency pairs", `<p>Pairs are commonly grouped as major, minor and exotic pairs. Major pairs include the US dollar and another widely traded currency. Minor pairs do not include the US dollar. Exotic pairs combine a major currency with a less frequently traded currency.</p><p>Before studying a pair, learn which economies and central banks influence its currencies. Different pairs can have different spreads, volatility and trading conditions.</p>`],
      ["Pips and price movement", `<p>A pip is a standard way of describing a small price movement. For many non-JPY pairs, a pip is usually the fourth decimal place. For many JPY pairs, it is usually the second decimal place. Some platforms display fractional pipettes.</p><p>Always check the instrument specification on your broker's platform. Do not assume every instrument uses the same pip convention.</p>`],
      ["Lots and trade size", `<p>A lot describes trade size. Standard, mini and micro lots are common terms, but contract sizes can differ by instrument and broker.</p><p>Understand contract size, pip value, spread, commission and margin before using a demo account. A larger position can magnify both gains and losses.</p>`],
      ["Market sessions", `<p>Forex activity often increases around the major financial centres: Sydney, Tokyo, London and New York. Session times shift with daylight-saving changes in some countries.</p><p>High activity does not guarantee a good opportunity. Learn how liquidity, spreads and scheduled news can affect market conditions.</p>`]
    ]
  },
  {
    id: "gold",
    title: "Gold Essentials",
    description: "Understand gold markets and key influences.",
    lessons: [
      ["Understanding gold", `<p>Gold is commonly quoted as XAU/USD, meaning the price of one troy ounce of gold in US dollars. Your broker may use a different contract specification, so always check the instrument details.</p>`],
      ["What can influence gold?", `<p>Gold prices can respond to changes in the US dollar, interest-rate expectations, inflation expectations, central-bank activity, geopolitical uncertainty and market demand. These influences can conflict, so no single factor predicts price direction reliably.</p>`],
      ["Gold volatility and risk", `<p>Gold can move quickly and spreads may widen during volatile periods. Learn the contract size, tick value, trading hours and margin requirements on a demo account before making decisions.</p>`]
    ]
  },
  {
    id: "price-action",
    title: "Price Action",
    description: "Study trends, structure and support/resistance.",
    lessons: [
      ["Reading a chart", `<p>A candlestick displays open, high, low and close for a chosen time interval. The candle body shows the distance between open and close; the wicks show the extremes reached during that interval.</p>`],
      ["Trends and market structure", `<p>A trend describes the general direction of price over a period. Traders often study swing highs and swing lows to describe structure. Chart interpretation is subjective and should be tested, not treated as certainty.</p>`],
      ["Support and resistance", `<p>Support and resistance are areas where price has previously reacted. They are zones rather than perfectly precise lines, and they can fail. Use them as one part of analysis, not as a guarantee.</p>`]
    ]
  },
  {
    id: "indicators",
    title: "Trading Indicators",
    description: "Understand indicators as supporting analytical tools.",
    lessons: [
      ["What is an indicator?", `<p>A technical indicator applies a calculation to price or volume data. Indicators can help organise information, but they are based on historical data and can lag or produce misleading signals.</p>`],
      ["Moving averages", `<p>A moving average smooths price data over a selected number of periods. A shorter period responds more quickly; a longer period responds more slowly. Neither setting predicts the future.</p>`],
      ["MACD basics", `<p>MACD compares two exponential moving averages. Its line, signal line and histogram can help describe momentum changes. Learn the calculation and limitations before interpreting crossovers.</p>`]
    ]
  },
  {
    id: "risk",
    title: "Risk Awareness & Journaling",
    description: "Learn risk concepts, planning and review.",
    lessons: [
      ["Why risk matters", `<p>Every market position involves uncertainty. Risk management is about understanding possible losses before acting and avoiding exposure that could harm essential finances.</p>`],
      ["Risk and reward concepts", `<p>Risk/reward compares a possible loss with a possible gain. A ratio alone does not make a strategy profitable; costs, execution, probability and changing market conditions matter.</p>`],
      ["Keeping a trading journal", `<p>A journal can record the reason for a decision, the market context, whether a plan was followed and what was learned. Review process and discipline rather than judging yourself by one outcome.</p>`]
    ]
  },
  {
    id: "news",
    title: "News & Fundamentals",
    description: "Learn how economic news can affect markets.",
    lessons: [
      ["Economic calendars", `<p>An economic calendar lists scheduled releases such as inflation, employment and central-bank announcements. Learn the meaning of the event, the release time in your local zone and the difference between forecast, previous and actual values.</p>`],
      ["Inflation and CPI", `<p>The Consumer Price Index measures changes in a basket of consumer prices. Markets may react when a release differs from expectations, but the reaction depends on context and can be unpredictable.</p>`],
      ["Central banks and interest rates", `<p>Central banks set policy to pursue goals such as price stability. Interest-rate expectations can influence currencies, bonds and gold, but markets may already have priced in expected decisions.</p>`]
    ]
  }
];

let currentUser = null;
let activeCourse = null;
let activeLessonIndex = 0;
let db = null;
let completedLessons = [];

function getCompleted() {
  return completedLessons;
}


async function saveCompleted(items) {
  if (!currentUser) return;

  completedLessons = items;

  const completedCourses = courses
    .filter(course =>
      course.lessons.every((_, index) =>
        completedLessons.includes(lessonKey(course.id, index))
      )
    )
    .map(course => course.id);

  await setDoc(doc(db, "learningProgress", currentUser.uid), {
    completedLessons: completedLessons,
    completedCourses: completedCourses,
    updatedAt: serverTimestamp()
  });
}

function lessonKey(courseId, lessonIndex) {
  return `${courseId}:${lessonIndex}`;
}

function renderDashboard() {
  const completed = getCompleted();
  const totalLessons = courses.reduce((sum, course) => sum + course.lessons.length, 0);
  $("courseCount").textContent = courses.length;
  $("completedCount").textContent = completed.length;
  $("progressPercent").textContent = `${Math.round((completed.length / totalLessons) * 100)}%`;

  const grid = $("courseGrid");
  grid.innerHTML = "";

  courses.forEach((course) => {
    const done = course.lessons.filter((_, i) => completed.includes(lessonKey(course.id, i))).length;
    const percent = Math.round((done / course.lessons.length) * 100);
    const card = document.createElement("article");
    card.className = "course";
    card.innerHTML = `
      <div class="meta">FREE LEARNING TRACK</div>
      <h3>${course.title}</h3>
      <p>${course.description}</p>
      <div class="small">${done} of ${course.lessons.length} lessons completed</div>
      <div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div>
      <button type="button">Open course</button>
    `;
    card.querySelector("button").addEventListener("click", () => openCourse(course.id));
    grid.appendChild(card);
  });
}

function openCourse(courseId) {
  activeCourse = courses.find((course) => course.id === courseId);
  if (!activeCourse) return;
  activeLessonIndex = 0;
  $("lessonArea").hidden = false;
  $("lessonCourseLabel").textContent = `${activeCourse.lessons.length} LESSONS`;
  $("lessonCourseTitle").textContent = activeCourse.title;
  $("lessonArea").scrollIntoView({ behavior: "smooth", block: "start" });
  renderLesson();
}

function renderLesson() {
  if (!activeCourse) return;
  const completed = getCompleted();
  const list = $("lessonList");
  list.innerHTML = "";

  activeCourse.lessons.forEach((lesson, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `lesson-choice${index === activeLessonIndex ? " active" : ""}`;
    const isDone = completed.includes(lessonKey(activeCourse.id, index));
    button.textContent = `${isDone ? "✓ " : ""}${index + 1}. ${lesson[0]}`;
    button.addEventListener("click", () => {
      activeLessonIndex = index;
      renderLesson();
    });
    list.appendChild(button);
  });

  const lesson = activeCourse.lessons[activeLessonIndex];
  $("lessonTitle").textContent = lesson[0];
  $("lessonBody").innerHTML = lesson[1];

  const done = completed.includes(lessonKey(activeCourse.id, activeLessonIndex));
  $("completeLesson").textContent = done ? "Mark as not complete" : "Mark lesson complete";
  $("lessonStatus").textContent = done ? "You've completed this lesson." : "Take your time and review the lesson.";
  $("previousLesson").disabled = activeLessonIndex === 0;
  $("nextLesson").disabled = activeLessonIndex === activeCourse.lessons.length - 1;
}

$("completeLesson").addEventListener("click", async () => {
  if (!activeCourse) return;

  const completed = [...getCompleted()];
  const key = lessonKey(activeCourse.id, activeLessonIndex);
  const index = completed.indexOf(key);

  if (index >= 0) {
    completed.splice(index, 1);
  } else {
    completed.push(key);
  }

  try {
    statusEl.textContent = "Saving your learning progress...";

    await saveCompleted(completed);

    renderDashboard();
    renderLesson();

    statusEl.textContent = "Your learning progress has been saved successfully.";
  } catch (error) {
    statusEl.textContent = "Could not save your progress: " + error.message;
  }
});

$("previousLesson").addEventListener("click", () => {
  if (activeCourse && activeLessonIndex > 0) {
    activeLessonIndex--;
    renderLesson();
  }
});

$("nextLesson").addEventListener("click", () => {
  if (activeCourse && activeLessonIndex < activeCourse.lessons.length - 1) {
    activeLessonIndex++;
    renderLesson();
  }
});

$("backToCourses").addEventListener("click", () => {
  $("lessonArea").hidden = true;
  activeCourse = null;
  $("courseGrid").scrollIntoView({ behavior: "smooth", block: "start" });
});

async function showUser(user) {
  currentUser = user || null;
  const signedIn = !!user;

  $("authView").hidden = signedIn;
  dashboardView.hidden = !signedIn;

  if (user) {
    const displayName = user.displayName || user.email || "Member";

    $("memberName").textContent = displayName;
    accountInfo.textContent = `Signed in as ${displayName}.`;

    completedLessons = [];

    try {
      const progressRef = doc(db, "learningProgress", user.uid);
      const progressSnap = await getDoc(progressRef);

      if (currentUser?.uid !== user.uid) return;

      if (progressSnap.exists()) {
        completedLessons = progressSnap.data().completedLessons || [];
      }

      renderDashboard();
    } catch (error) {
      statusEl.textContent = "Could not load your learning progress: " + error.message;
    }
  } else {
    completedLessons = [];
    $("lessonArea").hidden = true;
    activeCourse = null;
    statusEl.textContent = "";
    accountInfo.textContent = "You are currently signed out.";
  }
}

if (
  !firebaseConfig.apiKey ||
  !firebaseConfig.projectId ||
  firebaseConfig.apiKey.startsWith("PASTE_") ||
  firebaseConfig.projectId.startsWith("PASTE_")
) {
  statusEl.textContent = "Firebase setup is incomplete. Check firebase-config.js.";
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  db = getFirestore(app);

  $("signup").addEventListener("click", async () => {
    statusEl.textContent = "";
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!name || !email || password.length < 6) {
      statusEl.textContent = "Enter your name, email and a password of at least 6 characters.";
      return;
    }

    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      await sendEmailVerification(credential.user);
      await setDoc(doc(db, "profiles", credential.user.uid), {
        email,
        displayName: name,
        createdAt: serverTimestamp()
      });
      statusEl.textContent = "Account created successfully.";
    } catch (error) {
      statusEl.textContent = error.message;
    }
  });

  $("login").addEventListener("click", async () => {
  $("login").addEventListener("click", async () => {
  statusEl.textContent = "";

  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      emailInput.value.trim(),
      passwordInput.value
    );

    await credential.user.reload();

    if (!credential.user.emailVerified) {
      await sendEmailVerification(credential.user);
      await signOut(auth);

      statusEl.textContent =
        "Your email is not verified. A verification email has been sent. Please check your inbox and spam folder.";
      return;
    }

    statusEl.textContent = "Login successful.";

  } catch (error) {
    statusEl.textContent = error.message;
  }
});

  $("logout").addEventListener("click", async () => {
    try {
      await signOut(auth);
      statusEl.textContent = "You are logged out.";
    } catch (error) {
      statusEl.textContent = error.message;
    }
  });

  onAuthStateChanged(auth, async (user) => {
  await showUser(user);
});
}
