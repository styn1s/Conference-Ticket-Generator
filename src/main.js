try {
  if (typeof Temporal === "undefined") {
    const module = await import("temporal-polyfill");
    globalThis.Temporal = module.Temporal;
  }
} catch (error) {
  alert("Не удалось загрузить зависимость: " + error.message);
  throw error;
}

const MAX_SIZE = 5000 * 1024;
const MEMBERS_COUNT = 10001;
const TICKET_NUM_SIZE = 5;
const START_DATE = Temporal.PlainDate.from("2026-12-01");
const END_DATE = Temporal.PlainDate.from("2027-12-31");
const GITHUB_LENGTH = 39;
const ERRORS = {
  file: [
    "Please upload your photo (JPG or PNG, max size: 5MB)",
    "File too large. Please upload a photo under 5MB.",
    "Choose JPG or PNG file (max size: 5MB).",
  ],
  name: ["Please enter your fullname", "Fullname must consist of 2 words"],
  email: "Please enter a valid email",
  github: [
    "Please enter your nickname",
    "Nickname must consist of 1 word",
    "Nickname must starting with '@'",
    "Nickname can contain only alphabet letters (A-Z, a-z), numbers(0-9) and -(in the middle)",
    "Nickname must not exceed 39 characters",
  ],
};

const body = document.getElementById("body");
const mainSection = document.getElementById("main");
const heroSection = document.getElementById("hero");
const success = document.getElementById("success");
const fullnameHint = document.getElementById("fullname-hint");
const githubHint = document.getElementById("github-hint");
const firstName = document.getElementById("firstname");
const lastName = document.getElementById("lastname");
const ticketAvatar = document.getElementById("ticket-avatar");
const ticketFullName = document.getElementById("ticket-fullname");
const ticketEmail = document.getElementById("ticket-email");
const ticketGithub = document.getElementById("ticket-github");
const ticketNum = document.getElementById("ticket-number");
const ticketDate = document.getElementById("ticket-date");
const form = document.getElementById("ticket-form");
const dropzone = document.getElementById("dropzone");
const avatarWrapper = document.getElementById("avatar-wrapper");
const fileInput = document.getElementById("avatar-input");
const fileHint = document.getElementById("file-hint");
const nameInput = document.getElementById("fullname");
const githubInput = document.getElementById("github");
const emailInput = document.getElementById("email");
const emailHint = document.getElementById("email-hint");
const avatarIcon = document.getElementById("avatar-icon");
const btnsWrapper = document.getElementById("btnsWrapper");
const removeBtn = document.getElementById("remove-btn");
const changeBtn = document.getElementById("change-btn");
const dropzoneText = document.getElementById("dropzone-text");

const HINTS = {
  file: fileHint,
  fullname: fullnameHint,
  email: emailHint,
  github: githubHint,
};
const FIELDS = {
  file: fileInput,
  fullname: nameInput,
  email: emailInput,
  github: githubInput,
};
const DEFAULT_HINT = HINTS.file.innerHTML;
let currentAvatarURL = null;

fileInput.addEventListener("change", uploadAvatar);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const emailError = checkEmail(emailInput);
  const fileError = checkFile(fileInput.files[0]);
  const { nameError, filteredName } = checkName(nameInput);
  const githubError = checkGithub(githubInput);

  if (!emailError && !fileError && !nameError && !githubError) {
    clearAllErrors();
    showTicket(filteredName);
  }
  if (fileError) {
    showError(fileHint, fileError);
  }
  if (nameError) {
    showError(fullnameHint, nameError);
  }
  if (emailError) {
    showError(emailHint, emailError);
  }
  if (githubError) {
    showError(githubHint, githubError);
  }
});

dropzone.addEventListener("dragover", function (e) {
  e.preventDefault();
});

dropzone.addEventListener("drop", function (e) {
  e.preventDefault();

  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    const dt = new DataTransfer();

    for (const file of e.dataTransfer.files) {
      dt.items.add(file);
    }

    fileInput.files = dt.files;

    fileInput.dispatchEvent(new Event("change", { bubbles: true }));
  }
});

removeBtn.addEventListener("click", (e) => {
  e.preventDefault();
  removeAvatar();
});

changeBtn.addEventListener("click", (e) => {
  e.preventDefault();
  fileInput.click();
});

window.addEventListener("popstate", (e) => {
  if (e.state?.view === "ticket") {
    hideForm();
  } else {
    showForm();
  }
});

function uploadAvatar() {
  const file = fileInput.files[0];
  const errorMsg = checkFile(file);

  if (errorMsg) {
    if (file) {
      removeAvatar();
    }
    setFieldError(fileInput, true);
    showError(fileHint, errorMsg);
    return;
  }

  if (currentAvatarURL) {
    URL.revokeObjectURL(currentAvatarURL);
  }

  currentAvatarURL = getImgUrl(file);
  avatarWrapper.style.backgroundImage = `url(${currentAvatarURL})`;
  avatarIcon.style.display = "none";
  hideError(fileHint);
  setFieldError(fileInput, false);
  showBtns();
}

function showBtns() {
  btnsWrapper.style.display = "block";
  dropzoneText.style.display = "none";
}

function removeAvatar() {
  if (currentAvatarURL) {
    URL.revokeObjectURL(currentAvatarURL);
    currentAvatarURL = null;
  }
  avatarWrapper.style.backgroundImage = "none";
  btnsWrapper.style.display = "none";
  avatarIcon.style.display = "block";
  dropzoneText.style.display = "block";
  fileInput.value = "";
  hideError(fileHint);
}

function showError(hint, msg) {
  hint.innerHTML = `<span class='ticket-form__hint-ico ico-error'></span>${msg}`;
  hint.classList.add("error");
  hint.style.display = "block";
}

function hideError(hint) {
  if (hint === fileHint) {
    hint.innerHTML = DEFAULT_HINT;
    hint.classList.remove("error");
    return;
  }
  hint.style.display = "none";
}

function clearAllErrors() {
  Object.entries(HINTS).forEach(([key, hint]) => {
    hideError(hint);
    const field = FIELDS[key];
    field?.classList.remove("has-error");
    field?.setAttribute("aria-invalid", false);
  });
}

function showTicket(filteredName) {
  ticketDate.innerText = getRandomDate(START_DATE, END_DATE);
  ticketAvatar.src = currentAvatarURL ?? "";
  ticketFullName.innerText = nameInput.value;
  ticketGithub.innerText = githubInput.value;
  firstName.innerText = filteredName[0];
  lastName.innerText = filteredName[1] ?? "";
  ticketEmail.innerText = emailInput.value;
  ticketNum.innerText = getTicketNum();

  hideForm();
  history.pushState({ view: "ticket" }, "");
}

function showForm() {
  mainSection.style.visibility = "visible";
  heroSection.style.visibility = "visible";
  success.style.visibility = "hidden";
  body.classList.remove("positioned-bg");
}

function hideForm() {
  mainSection.style.visibility = "hidden";
  heroSection.style.visibility = "hidden";
  success.style.visibility = "visible";
  body.classList.add("positioned-bg");
}

function getImgUrl(file) {
  return URL.createObjectURL(file);
}

function getFilteredName(name) {
  return name.value.trim().split(/\s+/);
}

function getTicketNum() {
  let ticketNum = Math.floor(Math.random() * MEMBERS_COUNT).toString();
  return "#" + ticketNum.padStart(TICKET_NUM_SIZE, "0");
}

function getRandomDate(start, end) {
  let totalDays = start.until(end, { largestUnit: "day" }).days;
  let randomDays = Math.floor(Math.random() * (totalDays + 1));
  const randomDate = start.add({ days: randomDays });

  return randomDate.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function setFieldError(input, hasError) {
  input.classList.toggle("has-error", hasError);
  input.setAttribute("aria-invalid", hasError ? "true" : "false");
}

function checkFile(file) {
  let errorMsg = "";

  if (!file) {
    errorMsg = ERRORS.file[0];
  } else if (file.size > MAX_SIZE) {
    errorMsg = ERRORS.file[1];
    // removeAvatar();
  } else if (!["image/jpeg", "image/png"].includes(file.type)) {
    errorMsg = ERRORS.file[2];
    // removeAvatar();
  }

  if (errorMsg) {
    setFieldError(fileInput, true);
  }

  return errorMsg;
}

function checkEmail(email) {
  let errorMsg = "";
  const emailPattern = /^[a-z0-9.+_%-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i;

  if (!emailPattern.test(email.value)) {
    errorMsg = ERRORS.email;
    setFieldError(email, true);
  } else {
    setFieldError(email, false);
    hideError(emailHint);
  }

  return errorMsg;
}

function checkName(fullname) {
  let nameError = "";
  let filteredName = getFilteredName(fullname);

  if (!fullname.value) {
    nameError = ERRORS.name[0];
    setFieldError(fullname, true);
  } else if (filteredName.length !== 2) {
    nameError = ERRORS.name[1];
    setFieldError(fullname, true);
  } else {
    setFieldError(fullname, false);
    hideError(fullnameHint);
  }

  return { nameError, filteredName };
}

function checkGithub(nickname) {
  let errorMsg = "";
  const pattern = /^@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/;

  if (!nickname.value) {
    errorMsg = ERRORS.github[0];
    setFieldError(nickname, true);
  } else if (nickname.value.split(/\s+/).length > 1) {
    errorMsg = ERRORS.github[1];
    setFieldError(nickname, true);
  } else if (!nickname.value.startsWith("@")) {
    errorMsg = ERRORS.github[2];
    setFieldError(nickname, true);
  } else if (!pattern.test(nickname.value)) {
    errorMsg = ERRORS.github[3];
    setFieldError(nickname, true);
  } else if (nickname.value.length - 1 > GITHUB_LENGTH) {
    errorMsg = ERRORS.github[4];
    setFieldError(nickname, true);
  } else {
    setFieldError(nickname, false);
    hideError(githubHint);
  }

  return errorMsg;
}
