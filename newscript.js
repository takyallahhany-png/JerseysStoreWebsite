function getSession() {
  const s = localStorage.getItem("kitstore_session");
  return s ? JSON.parse(s) : null;
}

function signOut() {
  localStorage.removeItem("kitstore_session");
  window.location.href = "auth.html";
}
function loadAuthNav() {
  const nav = document.querySelector("nav");
  if (!nav) return;

  const session = getSession();
  const existing = document.getElementById("auth-nav-area");
  if (existing) existing.remove();

  const area = document.createElement("div");
  area.id = "auth-nav-area";
  area.style.cssText = `
    position: absolute; right: 24px;
    display: flex; align-items: center; gap: 16px;
  `;

  if (session) {
    area.innerHTML = `
      <span style="
        font-family: 'Barlow Condensed', sans-serif;
        font-size: 13px; letter-spacing: 2px; text-transform: uppercase;
        color: var(--grey);
      ">
        👤 <span style="color: var(--accent);">${session.name.split(" ")[0].toUpperCase()}</span>
      </span>
      <button onclick="signOut()" style="
        font-family: 'Barlow Condensed', sans-serif;
        font-size: 11px; letter-spacing: 2px; text-transform: uppercase;
        padding: 8px 16px; background: transparent;
        border: 1px solid var(--border); color: var(--grey);
        cursor: pointer; border-radius: var(--radius);
        transition: all var(--transition);
      "
      onmouseover="this.style.borderColor='var(--red)'; this.style.color='var(--red)';"
      onmouseout="this.style.borderColor='var(--border)'; this.style.color='var(--grey)';"
      >Sign Out</button>
    `;
  } else {
    area.innerHTML = `
      <a href="auth.html" style="
        font-family: 'Barlow Condensed', sans-serif;
        font-size: 13px; font-weight: 700; letter-spacing: 2px;
        text-transform: uppercase; color: var(--black);
        background: var(--accent); padding: 9px 20px;
        border-radius: var(--radius); text-decoration: none;
        transition: all var(--transition);
      "
      onmouseover="this.style.background='var(--white)';"
      onmouseout="this.style.background='var(--accent)';"
      >Sign In →</a>
    `;
  }

  nav.appendChild(area);
}
 const API = "http://localhost:3000";

  function setSession(user) {
    localStorage.setItem("kitstore_session", JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone
    }));
  }


  window.onload = function () {
    if (localStorage.getItem("kitstore_session")) {
      window.location.href = "index.html";
    }
  };

 
  function switchTab(tab) {
    document.getElementById("panel-signin").classList.toggle("active", tab === "signin");
    document.getElementById("panel-signup").classList.toggle("active", tab === "signup");
    document.getElementById("tab-signin").classList.toggle("active", tab === "signin");
    document.getElementById("tab-signup").classList.toggle("active", tab === "signup");
    clearAllErrors();
  }

  function clearErr(id) {
    document.getElementById(id).innerText = "";
  }

  function clearAllErrors() {
    document.querySelectorAll(".error").forEach(e => e.innerText = "");
  }


  function checkStrength() {
    const pw = document.getElementById("su-password").value;
    const fill = document.getElementById("strength-fill");
    const label = document.getElementById("strength-label");

    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    const levels = [
      { pct: "0%",   color: "transparent", text: "" },
      { pct: "25%",  color: "#ff2d2d",     text: "Weak" },
      { pct: "50%",  color: "#ff8800",     text: "Fair" },
      { pct: "75%",  color: "#e8ff00",     text: "Good" },
      { pct: "100%", color: "#00ff99",     text: "Strong" },
    ];

    const level = levels[Math.min(score, 4)];
    fill.style.width = pw.length ? level.pct : "0%";
    fill.style.background = level.color;
    label.innerText = pw.length ? level.text : "";
    label.style.color = level.color;
  }


  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function setLoading(btnId, loading) {
    const btn = document.getElementById(btnId);
    btn.disabled = loading;
    btn.style.opacity = loading ? "0.6" : "1";
    btn.style.cursor  = loading ? "not-allowed" : "pointer";
  }

  async function handleSignUp() {
    const name     = document.getElementById("su-name").value.trim();
    const email    = document.getElementById("su-email").value.trim().toLowerCase();
    const phone    = document.getElementById("su-phone").value.trim();
    const password = document.getElementById("su-password").value;
    const confirm  = document.getElementById("su-confirm").value;
    let valid = true;

    if (!name) {
      document.getElementById("su-name-error").innerText = "Name is required";
      valid = false;
    }
    if (!email) {
      document.getElementById("su-email-error").innerText = "Email is required";
      valid = false;
    } else if (!isValidEmail(email)) {
      document.getElementById("su-email-error").innerText = "Enter a valid email address";
      valid = false;
    }
    if (!phone) {
      document.getElementById("su-phone-error").innerText = "Phone number is required";
      valid = false;
    }
    if (!password) {
      document.getElementById("su-password-error").innerText = "Password is required";
      valid = false;
    } else if (password.length < 6) {
      document.getElementById("su-password-error").innerText = "Password must be at least 6 characters";
      valid = false;
    }
    if (!confirm) {
      document.getElementById("su-confirm-error").innerText = "Please confirm your password";
      valid = false;
    } else if (password !== confirm) {
      document.getElementById("su-confirm-error").innerText = "Passwords do not match";
      valid = false;
    }
    if (!valid) return;

    setLoading("btn-signup", true);

    try {

      const checkRes = await fetch(`${API}/users?email=${encodeURIComponent(email)}`);
      const existing = await checkRes.json();
      if (existing.length > 0) {
        document.getElementById("su-email-error").innerText = "An account with this email already exists";
        setLoading("btn-signup", false);
        return;
      }

      const newUser = {
        name,
        email,
        phone,
        password,
        createdAt: new Date().toISOString()
      };

      const res  = await fetch(`${API}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser)
      });
      const savedUser = await res.json();  


      setSession(savedUser);

      showSuccess("Account Created!", `Welcome to KitStore, ${name.split(" ")[0]}! Redirecting…`);

    } catch (err) {
      console.error(err);
      alert("Could not connect to the server. Make sure json-server is running on port 3000.");
      setLoading("btn-signup", false);
    }
  }

  async function handleSignIn() {
    const email    = document.getElementById("si-email").value.trim().toLowerCase();
    const password = document.getElementById("si-password").value;
    let valid = true;

    if (!email) {
      document.getElementById("si-email-error").innerText = "Email is required";
      valid = false;
    } else if (!isValidEmail(email)) {
      document.getElementById("si-email-error").innerText = "Enter a valid email address";
      valid = false;
    }
    if (!password) {
      document.getElementById("si-password-error").innerText = "Password is required";
      valid = false;
    }
    if (!valid) return;

    setLoading("btn-signin", true);

    try {
      
      const res   = await fetch(`${API}/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
      const users = await res.json();

      if (users.length === 0) {
        document.getElementById("si-password-error").innerText = "Incorrect email or password";
        setLoading("btn-signin", false);
        return;
      }

      setSession(users[0]);
      showSuccess("Welcome Back!", `Good to see you again, ${users[0].name.split(" ")[0]}! Redirecting…`);

    } catch (err) {
      console.error(err);
      alert("Could not connect to the server. Make sure json-server is running on port 3000.");
      setLoading("btn-signin", false);
    }
  }

 
  function showSuccess(heading, message) {
    document.getElementById("panel-signin").classList.remove("active");
    document.getElementById("panel-signup").classList.remove("active");
    document.querySelector(".auth-tabs").style.display = "none";
    document.getElementById("auth-success").classList.add("show");
    document.getElementById("success-heading").innerText = heading;
    document.getElementById("success-message").innerText = message;
    setTimeout(() => { window.location.href = "index.html"; }, 2000);
  }


function loadReviews() {
  fetch("http://localhost:3000/reviews")
    .then(res => res.json())
    .then(data => {
      let table = document.getElementById("reviews-table");
      if (!table) return;
      table.innerHTML = "";
      data.forEach(review => {
        table.innerHTML += `
          <tr>
            <td>${review.customerName}</td>
            <td>${review.productName}</td>
            <td>${review.review}</td>
          </tr>
        `;
      });
    })
    .catch(error => console.log("Error loading reviews:", error));
}

function addReview(event) {
  event.preventDefault();

  let customerName = document.getElementById("pname").value;
  let productName  = document.getElementById("pprice").value;
  let reviewText   = document.getElementById("pdesc").value;

  if (!customerName) { alert("Customer name is required"); return; }
  if (!productName)  { alert("Product name is required");  return; }
  if (!reviewText)   { alert("Review is required");        return; }

  let newReview = { customerName, productName, review: reviewText };

  fetch("http://localhost:3000/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newReview)
  })
  .then(res => res.json())
  .then(() => {
    alert("Review Added Successfully!");
    document.getElementById("product-form").reset();
    loadReviews();
  })
  .catch(error => console.log("Error adding review:", error));
}




function validateForm() {
  let name    = document.getElementById("name").value;
  let email   = document.getElementById("email").value;
  let message = document.getElementById("message").value;

  document.getElementById("name-error").innerText    = "";
  document.getElementById("email-error").innerText   = "";
  document.getElementById("message-error").innerText = "";

  let isValid = true;

  if (!name)    { document.getElementById("name-error").innerText    = "Name is required";    isValid = false; }
  if (!email)   { document.getElementById("email-error").innerText   = "Email is required";   isValid = false; }
  if (!message) { document.getElementById("message-error").innerText = "Message is required"; isValid = false; }

  return isValid;
}



function changeText() {
  let text = document.getElementById("welcome-text");
  if (text) {
    text.innerHTML = `Check Out Our<span>Latest Kits</span>`;
  }
  document.getElementById("home-products")?.scrollIntoView({ behavior: "smooth" });
}

function loadHomeProducts() {
  fetch("products.json")
    .then(res => res.json())
    .then(data => {
      let container = document.getElementById("home-products");
      if (!container) return;
      container.innerHTML = "";
      data.forEach(product => {
        container.innerHTML += `
          <div class="product" onclick="goToDetails(${product.id})">
            <img src="${product.image}" alt="${product.name}">
            <div class="product-tag">$${product.price}</div>
            <div class="product-info">
              <h3>${product.name}</h3>
              <p>NEW SEASON KIT →</p>
            </div>
          </div>
        `;
      });
    });
}

function goToDetails(id) {
  window.location.href = `details.html?id=${id}`;
}




function loadDetails() {
  const id = new URLSearchParams(window.location.search).get("id");

  fetch("./products.json")
    .then(res => res.json())
    .then(data => {
      let product = data.find(p => p.id == id);
      if (!product) { alert("Product not found"); return; }

      document.getElementById("title").innerText       = product.name;
      document.getElementById("main-image").src        = product.image;
      document.getElementById("price").innerText       = "$" + product.price;
      document.getElementById("description").innerText = product.description;

      let gallery   = document.getElementById("gallery");
      gallery.innerHTML = "";
      let allImages = [product.image, ...(product.images || [])];
      allImages.forEach(img => {
        gallery.innerHTML += `<img src="${img}" onclick="changeImage('${img}')" alt="thumbnail">`;
      });

      let sizesContainer = document.getElementById("sizes");
      sizesContainer.innerHTML = "";
      product.sizes.forEach(size => {
        sizesContainer.innerHTML += `<span class="size" onclick="selectSize(this,'${size}')">${size}</span>`;
      });

   
      const session = getSession();
      if (session) {
        const nameEl  = document.getElementById("customerName");
        const phoneEl = document.getElementById("phone");
        if (nameEl && !nameEl.value)   nameEl.value  = session.name;
        if (phoneEl && !phoneEl.value) phoneEl.value = session.phone || "";
      }
    })
    .catch(err => console.log("ERROR =", err));
}

function changeImage(img) {
  document.getElementById("main-image").src = img;
}

let selectedSize = "";

function selectSize(el, size) {
  selectedSize = size;
  document.querySelectorAll(".size").forEach(s => s.classList.remove("selected"));
  el.classList.add("selected");
}




function addToCart() {
  let name    = document.getElementById("customerName").value;
  let address = document.getElementById("address").value;
  let phone   = document.getElementById("phone").value;

  if (!selectedSize)              { alert("Please select a size");      return; }
  if (!name || !address || !phone){ alert("Please fill all fields");    return; }

  const productId  = new URLSearchParams(window.location.search).get("id");
  let productName  = document.getElementById("title").innerText;
  let price        = document.getElementById("price").innerText;

  let order = {
    productId, productName, price,
    size: selectedSize,
    customerName: name, address, phone,
    date: new Date().toISOString()
  };

  fetch("http://localhost:3000/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order)
  })
  .then(res => res.json())
  .then(() => {
    alert("🎉 Order placed successfully!");
    document.getElementById("customerName").value = "";
    document.getElementById("address").value      = "";
    document.getElementById("phone").value        = "";
    selectedSize = "";
    document.querySelectorAll(".size").forEach(s => s.classList.remove("selected"));
  })
  .catch(err => { console.log(err); alert("Something went wrong!"); });
}




window.onload = function () {
  loadAuthNav();

  if (document.getElementById("home-products")) {
    loadHomeProducts();
  }

  if (document.getElementById("reviews-table")) {
    loadReviews();
  }

  if (document.getElementById("title")) {
    loadDetails();
  }
};

