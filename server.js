require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

const PORT = 3000;
let users = {};

function getUser(userId) {
  if (!users[userId]) {
    users[userId] = {
      xp: 0,
      conversions: []
    };
  }
  return users[userId];
}

app.get('/postback', (req, res) => {
  const { user_id, status } = req.query;

  console.log('POSTBACK:', req.query);

  if (!user_id) return res.send('error');

  let level = 1;
  const match = user_id.match(/_lvl(\d+)$/);
  if (match) level = parseInt(match[1], 10);

  const baseId = user_id.replace(/_lvl\d+$/, '');
  const user = getUser(baseId);

  const already = user.conversions.find(c => c.level === level);
  if (already) return res.send('duplicate');

  user.xp += 100;

  user.conversions.push({
    level,
    status: status || 'approved',
    time: new Date().toISOString()
  });

  console.log(`Nivel ${level} desbloqueado para ${baseId}`);
  res.send('ok');
});

app.get('/user/:id', (req, res) => {
  res.json(getUser(req.params.id));
});

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});