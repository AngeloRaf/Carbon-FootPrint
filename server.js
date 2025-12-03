require('dotenv').config();
const express = require('express');
const session = require('express-session');
const db = require('./database');
const calculate = require('./carbon');

const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'monsecret',
  resave: false,
  saveUninitialized: false
}));

// === BASE UTILISATEURS (pour le projet univ, on met en dur) ===
const users = [
  { email: "etudiant@univ.fr", password: "123456" },
  { email: "admin@footprint.com", password: "admin" },
  { email: "test@test.com", password: "test" }
];

// === Middleware : est-ce que l'utilisateur est connecté ? ===
function requireLogin(req, res, next) {
  if (req.session.user) {
    next();
  } else {
    res.redirect('/login');
  }
}

// === Routes ===
app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    req.session.user = user;
    res.redirect('/');
  } else {
    res.render('login', { error: "Email ou mot de passe incorrect !" });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

// === Pages protégées ===
app.get('/', requireLogin, (req, res) => {
  req.session.answers = {};
  res.render('home');
});

app.get('/form', requireLogin, (req, res) => {
  const step = req.query.step ? parseInt(req.query.step) : 1;
  const titles = ["", "Ton trajet", "Ton assiette", "Ton campus"];
  res.render('form', { step, title: titles[step], answers: req.session.answers || {} });
});

app.post('/form', requireLogin, (req, res) => {
  req.session.answers = { ...req.session.answers, ...req.body };
  
  const currentStep = Object.keys(req.body).some(k => k.startsWith('q11')) ? 3 :
                      Object.keys(req.body).some(k => k.startsWith('q6')) ? 2 : 1;

  if (currentStep < 3) {
    res.redirect(`/form?step=${currentStep + 1}`);
  } else {
    const total = calculate(req.session.answers);
    
    // Sauvegarde avec l'email de l'utilisateur
    db.run(`INSERT INTO answers (trajet, km, repas, viande, campus, chauffage, total, email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.session.answers.q1, req.session.answers.q2, req.session.answers.q6, 
       req.session.answers.q7, req.session.answers.q11, req.session.answers.q12, total, req.session.user.email]);

    res.render('result', { total, answers: req.session.answers });
  }
});

app.listen(3000, () => {
  console.log("Serveur prêt → http://localhost:3000");
  console.log("Login test : test@test.com / test");
});