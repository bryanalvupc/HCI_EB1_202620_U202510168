document.addEventListener('DOMContentLoaded', () => {
  // Referencias al DOM
  const registerForm = document.getElementById('registerForm');
  const loginForm = document.getElementById('loginForm');
  const registerMessage = document.getElementById('registerMessage');
  const loginMessage = document.getElementById('loginMessage');
  const userCountBadge = document.getElementById('userCountBadge');

  const sessionBanner = document.getElementById('sessionBanner');
  const welcomeUserTitle = document.getElementById('welcomeUserTitle');
  const welcomeUserDetails = document.getElementById('welcomeUserDetails');
  const btnLogout = document.getElementById('btnLogout');

  // Obtener usuarios almacenados en localStorage
  const STORAGE_USERS_KEY = 'conectaparques_users';
  const STORAGE_ACTIVE_KEY = 'conectaparques_active_user';

  function getUsers() {
    const data = localStorage.getItem(STORAGE_USERS_KEY);
    return data ? JSON.parse(data) : [];
  }

  function saveUsers(users) {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
    updateUserCounter();
  }

  function updateUserCounter() {
    userCountBadge.textContent = getUsers().length;
  }

  function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `form-message ${type}`;
    element.classList.remove('hidden');
  }

  function renderActiveSession(user) {
    if (!user) {
      sessionBanner.classList.add('hidden');
      return;
    }
    welcomeUserTitle.textContent = `¡Bienvenido, ${user.nombres} ${user.apellidos}!`;
    welcomeUserDetails.textContent = `Correo: ${user.correo} | Distrito: ${user.distrito} | Teléfono: ${user.numero}`;
    sessionBanner.classList.remove('hidden');
  }

  // Inicializar contador y verificar si hay sesión activa
  updateUserCounter();
  const savedActiveUser = localStorage.getItem(STORAGE_ACTIVE_KEY);
  if (savedActiveUser) {
    renderActiveSession(JSON.parse(savedActiveUser));
  }

  // Manejo del formulario de Registro
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nombres = document.getElementById('regNombres').value.trim();
    const apellidos = document.getElementById('regApellidos').value.trim();
    const correo = document.getElementById('regCorreo').value.trim().toLowerCase();
    const password = document.getElementById('regPassword').value;
    const distrito = document.getElementById('regDistrito').value.trim();
    const numero = document.getElementById('regNumero').value.trim();

    // Validaciones básicas
    if (!nombres || !apellidos || !correo || !password || !distrito || !numero) {
      showMessage(registerMessage, 'Por favor, completa todos los campos obligatorios.', 'error');
      return;
    }

    if (password.length < 6) {
      showMessage(registerMessage, 'La contraseña debe tener al menos 6 caracteres.', 'error');
      return;
    }

    const users = getUsers();
    const emailExists = users.some((u) => u.correo === correo);

    if (emailExists) {
      showMessage(registerMessage, 'Este correo ya se encuentra registrado. Intenta iniciar sesión.', 'error');
      return;
    }

    const newUser = {
      id: Date.now(),
      nombres,
      apellidos,
      correo,
      password,
      distrito,
      numero
    };

    users.push(newUser);
    saveUsers(users);

    showMessage(registerMessage, `¡Registro exitoso! Ahora puedes iniciar sesión con ${correo}.`, 'success');
    registerForm.reset();

    // Autocompletar correo en el formulario de inicio de sesión
    document.getElementById('loginCorreo').value = correo;
  });

  // Manejo del formulario de Iniciar Sesión
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const correo = document.getElementById('loginCorreo').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;

    if (!correo || !password) {
      showMessage(loginMessage, 'Ingresa tu correo y contraseña.', 'error');
      return;
    }

    const users = getUsers();
    const foundUser = users.find((u) => u.correo === correo && u.password === password);

    if (!foundUser) {
      showMessage(loginMessage, 'Correo o contraseña incorrectos.', 'error');
      return;
    }

    localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(foundUser));
    renderActiveSession(foundUser);
    showMessage(loginMessage, `Sesión iniciada correctamente como ${foundUser.nombres}.`, 'success');
    loginForm.reset();
  });

  // Cerrar sesión
  btnLogout.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_ACTIVE_KEY);
    renderActiveSession(null);
    loginMessage.classList.add('hidden');
  });

  // Previsualización de imágenes en las secciones inferiores
  const imageInputs = document.querySelectorAll('.image-input');
  imageInputs.forEach((input) => {
    input.addEventListener('change', (e) => {
      const file = e.target.files[0];
      const targetId = input.getAttribute('data-target');
      const container = document.getElementById(targetId);

      if (file && container) {
        const reader = new FileReader();
        reader.onload = (event) => {
          container.innerHTML = `<img src="${event.target.result}" alt="Imagen cargada por el usuario">`;
        };
        reader.readAsDataURL(file);
      }
    });
  });
});
