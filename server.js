require('dotenv').config();
const express = require('express');
const session = require('express-session');
const db = require('./database');
const calculate = require('./carbon');

const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: true }));

let step = 1;

app.get('/', (req, res) => {
  req.session.answers = {};
  step = 1;
  res.render('home');
});

app.get('/form', (req, res) => {
  const titles = ["", "Ton trajet", "Ton assiette", "Ton campus"];
  res.render('form', { step, title: titles[step], answers: req.session.answers || {} });
});

app.post('/form', (req, res) => {
  req.session.answers = { ...req.session.answers, ...req.body };

  if (step < 3) {
    step++;
    res.redirect('/form');
  } else {
    // Calcul final
    const total = calculate(req.session.answers);

    // Sauvegarde simple
    db.run(`INSERT INTO answers (trajet, km, repas, viande, campus, chauffage, total)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.session.answers.trajet, req.session.answers.km, req.session.answers.repas,
       req.session.answers.viande, req.session.answers.campus, req.session.answers.chauffage, total]);

    res.render('result', { total, answers: req.session.answers });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`http://localhost:${process.env.PORT || 3000}`);
  console.log("C’est prêt bro !");
});