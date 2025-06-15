const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

const userController = {
  async register(req, res) {
    try {
      const { name, email, password } = req.body;

      if (await User.findOne({ where: { email } })) {
        return res.status(400).json({ error: "User already exists" });
      }

      const user = await User.create({
        name,
        email,
        password: await bcrypt.hash(password, 10),
      });

      user.password = undefined;
      return res.status(201).json(user);
    } catch (err) {
      return res.status(400).json({ error: "Registration failed" });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(400).json({ error: "User not found" });
      }

      if (!(await bcrypt.compare(password, user.password))) {
        return res.status(400).json({ error: "Invalid password" });
      }

      user.password = undefined;
      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
      });

      return res.json({ user, token });
    } catch (err) {
      return res.status(400).json({ error: "Login failed" });
    }
  },

  async getProfile(req, res) {
    try {
      const user = await User.findByPk(req.user.id);
      user.password = undefined;
      return res.json(user);
    } catch (err) {
      return res.status(400).json({ error: "Failed to get profile" });
    }
  },

  async updateProfile(req, res) {
    try {
      const { name, email, password } = req.body;
      const user = await User.findByPk(req.user.id);

      if (email && email !== user.email) {
        if (await User.findOne({ where: { email } })) {
          return res.status(400).json({ error: "Email already in use" });
        }
      }

      await user.update({
        name: name || user.name,
        email: email || user.email,
        password: password ? await bcrypt.hash(password, 10) : user.password,
      });

      user.password = undefined;
      return res.json(user);
    } catch (err) {
      return res.status(400).json({ error: "Failed to update profile" });
    }
  },

  async listUsers(req, res) {
    try {
      const users = await User.findAll({
        attributes: { exclude: ["password"] },
      });
      return res.json(users);
    } catch (err) {
      return res.status(400).json({ error: "Failed to list users" });
    }
  },

  async getUser(req, res) {
    try {
      const user = await User.findByPk(req.params.id, {
        attributes: { exclude: ["password"] },
      });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.json(user);
    } catch (err) {
      return res.status(400).json({ error: "Failed to get user" });
    }
  },

  async updateUser(req, res) {
    try {
      const { name, email, isAdmin } = req.body;
      const user = await User.findByPk(req.params.id);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (email && email !== user.email) {
        if (await User.findOne({ where: { email } })) {
          return res.status(400).json({ error: "Email already in use" });
        }
      }

      await user.update({
        name: name || user.name,
        email: email || user.email,
        isAdmin: isAdmin !== undefined ? isAdmin : user.isAdmin,
      });

      user.password = undefined;
      return res.json(user);
    } catch (err) {
      return res.status(400).json({ error: "Failed to update user" });
    }
  },

  async deleteUser(req, res) {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      await user.destroy();
      return res.status(204).send();
    } catch (err) {
      return res.status(400).json({ error: "Failed to delete user" });
    }
  },
};

module.exports = userController;
