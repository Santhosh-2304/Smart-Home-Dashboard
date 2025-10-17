// server/routes/homes.js
const express = require('express');
const router = express.Router();
const Home = require('../models/Home');
const History = require('../models/History');

// GET /api/homes -> list homes summary
router.get('/', async (req,res) => {
  try {
    const homes = await Home.find();
    const result = homes.map(h => ({
      _id: h._id,
      name: h.name,
      totalLights: h.lights.length,
      onCount: h.lights.filter(l => l.on).length
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/homes/:id -> full home details
router.get('/:id', async (req,res) => {
  try {
    const home = await Home.findById(req.params.id);
    if (!home) return res.status(404).json({ message: 'Home not found' });
    res.json(home);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * PUT /api/homes/:id/lights
 * body:
 *  - { setAll: true, on: true, user: { name, email } }  -> set all lights on/off (creates history entries)
 *  - { lights: [{ _id, on }, ...], user: {...} } -> update specific lights
 */
router.put('/:id/lights', async (req,res) => {
  try {
    const { setAll, on, lights, user } = req.body;
    const home = await Home.findById(req.params.id);
    if (!home) return res.status(404).json({ message: 'Home not found' });

    const historyDocs = [];

    if (setAll !== undefined) {
      home.lights.forEach(l => {
        if (l.on !== !!on) {
          // create history doc for this light changing
          historyDocs.push({
            homeId: home._id,
            lightId: l._id,
            lightName: l.name,
            userName: user?.name || (user?.email || 'Unknown'),
            userEmail: user?.email || 'unknown@local',
            action: on ? 'on' : 'off',
            createdAt: new Date()
          });
        }
        l.on = !!on;
      });
    } else if (Array.isArray(lights)) {
      lights.forEach(update => {
        const l = home.lights.id(update._id);
        if (l && l.on !== !!update.on) {
          historyDocs.push({
            homeId: home._id,
            lightId: l._id,
            lightName: l.name,
            userName: user?.name || (user?.email || 'Unknown'),
            userEmail: user?.email || 'unknown@local',
            action: update.on ? 'on' : 'off',
            createdAt: new Date()
          });
          l.on = !!update.on;
        }
      });
    }

    await home.save();

    if (historyDocs.length) {
      await History.insertMany(historyDocs);
    }

    res.json(home);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/homes/:id/lights/:lightId -> toggle one light
router.patch('/:id/lights/:lightId', async (req,res) => {
  try {
    const { on, user } = req.body;
    const home = await Home.findById(req.params.id);
    if (!home) return res.status(404).json({ message: 'Home not found' });
    const light = home.lights.id(req.params.lightId);
    if (!light) return res.status(404).json({ message: 'Light not found' });

    // Only create history if state changed
    if (light.on !== !!on) {
      // save new state
      light.on = !!on;
      await home.save();

      const history = new History({
        homeId: home._id,
        lightId: light._id,
        lightName: light.name,
        userName: user?.name || (user?.email || 'Unknown'),
        userEmail: user?.email || 'unknown@local',
        action: on ? 'on' : 'off',
        createdAt: new Date()
      });
      await history.save();
      return res.json(home);
    } else {
      // nothing changed
      return res.json(home);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * GET /api/homes/:id/history
 * optional query params: userName, lightId, from, to, page, limit
 */
router.get('/:id/history', async (req, res) => {
  try {
    const { id } = req.params;
    const { userName, lightId, from, to, page = 1, limit = 50 } = req.query;

    const query = { homeId: id };
    if (userName) query.userName = new RegExp(userName, 'i');
    if (lightId) query.lightId = lightId;
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) query.createdAt.$lte = new Date(to);
    }

    const skip = (Math.max(1, page) - 1) * Math.max(1, limit);

    const [items, total] = await Promise.all([
      History.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      History.countDocuments(query)
    ]);

    res.json({ items, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
