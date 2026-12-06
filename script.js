// Painting par click karo: details dikhti hain. Dobara click karo: band.
var cards = document.querySelectorAll(".card");

for (var i = 0; i < cards.length; i++) {
  cards[i].onclick = function () {
    this.classList.toggle("show");
  };
}

// Contact form: Send dabane par thank you message
var form = document.getElementById("form");

if (form) {
  form.onsubmit = function (e) {
    e.preventDefault();
    form.reset();
    document.getElementById("ok").textContent = "Thank you! We got your message.";
  };
}
