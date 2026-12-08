(function () {
  var head = document.querySelector(".site-head");
  var menu = document.querySelector(".menu");
  var nav = document.getElementById("nav");

  function setMenu(open) {
    head.classList.toggle("is-open", open);
    menu.setAttribute("aria-expanded", open ? "true" : "false");
    menu.textContent = open ? "Close" : "Menu";
  }

  menu.addEventListener("click", function () {
    setMenu(!head.classList.contains("is-open"));
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });

  var amount = document.getElementById("amount");
  var ref = document.getElementById("ref");
  var payer = document.getElementById("payer");
  var email = document.getElementById("email");
  var discussed = document.getElementById("discussed");
  var due = document.getElementById("due");
  var payLabel = document.getElementById("pay-label");
  var wireAmount = document.getElementById("wire-amount");
  var wireRef = document.getElementById("wire-ref");
  var cardPanel = document.getElementById("panel-card");
  var bankPanel = document.getElementById("panel-bank");
  var tabCard = document.getElementById("tab-card");
  var tabBank = document.getElementById("tab-bank");
  var form = document.getElementById("pay-form");
  var success = document.getElementById("success");
  var summaryError = document.getElementById("summary-error");
  var cardError = document.getElementById("card-error");
  var bankError = document.getElementById("bank-error");
  var ccName = document.getElementById("cc-name");
  var ccNumber = document.getElementById("cc-number");
  var ccExp = document.getElementById("cc-exp");
  var ccCvc = document.getElementById("cc-cvc");
  var method = "bank";

  function money(value) {
    var n = Number(String(value).replace(/[^0-9.]/g, ""));
    if (!n) return "$0.00";
    return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
  }

  function syncSummary() {
    var label = money(amount.value);
    due.textContent = label;
    wireAmount.textContent = label;
    wireRef.textContent = ref.value.trim() || "—";
    payLabel.textContent = "Pay " + label;
  }

  amount.addEventListener("input", syncSummary);
  ref.addEventListener("input", syncSummary);

  function showError(node, message) {
    node.hidden = !message;
    node.textContent = message || "";
  }

  function summaryProblem() {
    if (!payer.value.trim() || !email.value.trim() || !ref.value.trim()) {
      return "Enter your name, email, and the invoice reference.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      return "Enter a valid email address.";
    }
    var n = Number(String(amount.value).replace(/[^0-9.]/g, ""));
    if (!n || n <= 0) return "Enter the amount on the invoice.";
    var scopes = form.querySelectorAll('input[name="scope"]:checked');
    if (!scopes.length) return "Choose structural, civil, MEP, or more than one.";
    if (!discussed.checked) return "Confirm that you already discussed this project with Justin Summerlin.";
    return "";
  }

  function digits(value) { return String(value).replace(/\D/g, ""); }

  function brandOf(num) {
    if (/^3/.test(num)) return "AMEX";
    if (/^4/.test(num)) return "VISA";
    if (/^5/.test(num)) return "MASTERCARD";
    if (/^6/.test(num)) return "DISCOVER";
    return "CARD";
  }

  ccNumber.addEventListener("input", function () {
    var d = digits(ccNumber.value).slice(0, 16);
    ccNumber.value = d.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
    var shown = ccNumber.value || "•••• •••• •••• ••••";
    document.getElementById("plastic-number").textContent = shown;
    document.getElementById("brand").textContent = brandOf(d);
  });

  ccName.addEventListener("input", function () {
    document.getElementById("plastic-name").textContent = ccName.value.trim().toUpperCase() || "YOUR NAME";
  });

  ccExp.addEventListener("input", function () {
    var d = digits(ccExp.value).slice(0, 4);
    ccExp.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d;
    document.getElementById("plastic-exp").textContent = d.length ? (d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d) : "MM/YY";
  });

  function cardProblem() {
    var num = digits(ccNumber.value);
    if (num.length < 13 || num.length > 16) return "Enter the full card number.";
    if (!ccName.value.trim()) return "Enter the name on the card.";
    var exp = digits(ccExp.value);
    if (exp.length !== 4) return "Enter the expiry as MM / YY.";
    var month = Number(exp.slice(0, 2));
    if (month < 1 || month > 12) return "Enter a valid expiry month.";
    if (digits(ccCvc.value).length < 3) return "Enter the CVC.";
    return "";
  }

  function clearCard() {
    ccNumber.value = "";
    ccName.value = "";
    ccExp.value = "";
    ccCvc.value = "";
    document.getElementById("zip").value = "";
    document.getElementById("plastic-number").textContent = "•••• •••• •••• ••••";
    document.getElementById("plastic-name").textContent = "YOUR NAME";
    document.getElementById("plastic-exp").textContent = "MM/YY";
    document.getElementById("brand").textContent = "CARD";
  }

  function scopes() {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="scope"]:checked'),
      function (box) { return box.value; }
    ).join(", ");
  }

  function finish(kind) {
    clearCard();
    var text = "Payment slip for invoice " + ref.value.trim()
      + ". Amount " + money(amount.value)
      + ". Method: " + kind
      + ". Name: " + payer.value.trim()
      + ". Scope: " + scopes() + ".";
    document.getElementById("success-copy").textContent =
      "Invoice " + ref.value.trim() + " for " + money(amount.value)
      + " is ready to match. Send a photo or PDF of the payment slip on WhatsApp so it is attached to this project. Thank you.";
    document.getElementById("wa-link").href = "https://wa.me/3584573990401?text=" + encodeURIComponent(text);
    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function selectMethod(next) {
    method = next;
    var cardOn = next === "card";
    cardPanel.hidden = !cardOn;
    bankPanel.hidden = cardOn;
    tabCard.classList.toggle("is-on", cardOn);
    tabBank.classList.toggle("is-on", !cardOn);
    tabCard.setAttribute("aria-selected", cardOn ? "true" : "false");
    tabBank.setAttribute("aria-selected", cardOn ? "false" : "true");
  }

  tabCard.addEventListener("click", function () { selectMethod("card"); });
  tabBank.addEventListener("click", function () { selectMethod("bank"); });

  document.getElementById("copy-ref").addEventListener("click", function () {
    var value = ref.value.trim();
    if (!value || !navigator.clipboard) return;
    navigator.clipboard.writeText(value);
    this.textContent = "Copied";
    var button = this;
    setTimeout(function () { button.textContent = "Copy"; }, 1200);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var problem = summaryProblem();
    showError(summaryError, problem);
    if (problem) return;
    if (method === "bank") {
      showError(bankError, "");
      finish("bank transfer");
      return;
    }
    var cardIssue = cardProblem();
    showError(cardError, cardIssue);
    if (cardIssue) return;
    finish("credit card");
  });

  document.getElementById("pay-bank").addEventListener("click", function () {
    var problem = summaryProblem();
    showError(bankError, problem);
    showError(summaryError, problem);
    if (problem) return;
    finish("bank transfer");
  });

  document.getElementById("again").addEventListener("click", function () {
    form.reset();
    syncSummary();
    selectMethod("bank");
    showError(summaryError, "");
    showError(cardError, "");
    showError(bankError, "");
    success.hidden = true;
    form.hidden = false;
  });

  syncSummary();
})();
