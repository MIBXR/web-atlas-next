customElements.define("email-signup", class extends HTMLElement {
  connectedCallback() {
    const form = this.querySelector("form");
    const fields = form.querySelector(".email-signup-fields");
    const notice = form.querySelector(".email-signup-alert");
    form.onsubmit = event => {
      event.preventDefault();
      fields.classList.remove("is-active");
      notice.classList.add("is-active");
      notice.querySelector("a").focus({ preventScroll: true });
    };
  }
});

const carbonPlaceholder = document.getElementById('carbon-responsive');
carbonPlaceholder.style.height = '161.40625px';
carbonPlaceholder.style.maxWidth = '400px';
