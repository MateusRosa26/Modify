const userService = require("../services/user-service");

const userController = {
  async register(req, res) {
    try {
      const user = await userService.registerUser(req.body);
      return res.status(201).json({
        message: "User created successfully",
        user,
      });
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Registration failed" });
    }
  },

  async login(req, res) {
    try {
      const { user, token } = await userService.loginUser(req.body);
      return res.json({
        message: "Login successful",
        user,
        token,
      });
    } catch (err) {
      return res.status(400).json({ error: err.message || "Login failed" });
    }
  },

  async getProfile(req, res) {
    try {
      const user = await userService.getProfile(req.user.id);
      return res.json(user);
    } catch (err) {
      return res
        .status(err.message === "User not found" ? 404 : 400)
        .json({ error: err.message || "Failed to get profile" });
    }
  },

  async updateProfile(req, res) {
    try {
      const user = await userService.updateProfile(req.user.id, req.body);
      return res.json({
        message: "Profile updated successfully",
        user,
      });
    } catch (err) {
      return res
        .status(err.message === "User not found" ? 404 : 400)
        .json({ error: err.message || "Failed to update profile" });
    }
  },

  async addAddress(req, res) {
    try {
      const address = await userService.addAddress(req.user.id, req.body);
      return res.status(201).json({
        message: "Address added successfully",
        address,
      });
    } catch (err) {
      return res.status(400).json({ error: "Failed to add address" });
    }
  },

  async addBodyMeasurements(req, res) {
    try {
      const measurements = await userService.addBodyMeasurements(
        req.user.id,
        req.body
      );
      return res.status(201).json({
        message: "Body measurements added successfully",
        measurements,
      });
    } catch (err) {
      return res.status(400).json({ error: "Failed to add body measurements" });
    }
  },

  async listUsers(req, res) {
    try {
      const result = await userService.listUsers(req.query);
      return res.json(result);
    } catch (err) {
      return res.status(400).json({ error: "Failed to list users" });
    }
  },

  async getUser(req, res) {
    try {
      const user = await userService.getUser(req.params.id);
      return res.json(user);
    } catch (err) {
      return res
        .status(err.message === "User not found" ? 404 : 400)
        .json({ error: err.message || "Failed to get user" });
    }
  },

  async changePassword(req, res) {
    try {
      const result = await userService.changePassword(req.user.id, req.body);
      return res.json(result);
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Failed to change password" });
    }
  },

  async deactivateAccount(req, res) {
    try {
      const result = await userService.deactivateAccount(req.user.id);
      return res.json(result);
    } catch (err) {
      return res.status(400).json({ error: "Failed to deactivate account" });
    }
  },
};

module.exports = userController;
