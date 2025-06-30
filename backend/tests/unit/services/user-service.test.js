const userService = require("../../../src/services/user-service");
const { User, DesignerProfile } = require("../../../src/models");
const userFixtures = require("../../fixtures/user-fixtures");
const { Op } = require("sequelize");

// Mock dos models
jest.mock("../../../src/models");

describe("UserService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("registerUser", () => {
    it("should register a new client user successfully", async () => {
      // Arrange
      const userData = userFixtures.validUser;
      const mockUser = {
        id: "user-123",
        ...userData,
        password: undefined,
      };

      User.findOne.mockResolvedValue(null);
      User.create.mockResolvedValue(mockUser);

      // Act
      const result = await userService.registerUser(userData);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({
        where: {
          [Op.or]: [{ email: userData.email }, { username: userData.username }],
        },
      });
      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining(userData)
      );
      expect(result).toEqual(mockUser);
      expect(result.password).toBeUndefined();
    });

    it("should register a designer user and create designer profile", async () => {
      // Arrange
      const userData = userFixtures.designerUser;
      const mockUser = {
        id: "designer-123",
        ...userData,
        password: undefined,
      };

      User.findOne.mockResolvedValue(null);
      User.create.mockResolvedValue(mockUser);
      DesignerProfile.create.mockResolvedValue({ id: "profile-123" });

      // Act
      const result = await userService.registerUser(userData);

      // Assert
      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining(userData)
      );
      expect(DesignerProfile.create).toHaveBeenCalledWith({
        user_id: mockUser.id,
        experience_level: "BEGINNER",
      });
      expect(result).toEqual(mockUser);
    });

    it("should throw error if user already exists", async () => {
      // Arrange
      const userData = userFixtures.validUser;
      const existingUser = { id: "existing-123", ...userData };

      User.findOne.mockResolvedValue(existingUser);

      // Act & Assert
      await expect(userService.registerUser(userData)).rejects.toThrow(
        "User with this email or username already exists"
      );
    });
  });

  describe("loginUser", () => {
    it("should login user successfully with valid credentials", async () => {
      // Arrange
      const loginData = userFixtures.loginData;
      const mockUser = {
        id: "user-123",
        email: loginData.email,
        user_type: "CLIENT",
        is_active: true,
        checkPassword: jest.fn().mockResolvedValue(true),
        update: jest.fn().mockResolvedValue(true),
      };

      User.findOne.mockResolvedValue(mockUser);

      // Act
      const result = await userService.loginUser(loginData);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({
        where: { email: loginData.email },
        include: [
          {
            model: DesignerProfile,
            as: "designer_profile",
            required: false,
          },
        ],
      });
      expect(mockUser.checkPassword).toHaveBeenCalledWith(loginData.password);
      expect(mockUser.update).toHaveBeenCalledWith({
        last_active: expect.any(Date),
      });
      expect(result).toHaveProperty("user");
      expect(result).toHaveProperty("token");
      expect(result.user.password).toBeUndefined();
    });

    it("should throw error if user not found", async () => {
      // Arrange
      const loginData = userFixtures.loginData;
      User.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(userService.loginUser(loginData)).rejects.toThrow(
        "User not found"
      );
    });

    it("should throw error if account is deactivated", async () => {
      // Arrange
      const loginData = userFixtures.loginData;
      const mockUser = {
        id: "user-123",
        email: loginData.email,
        is_active: false,
      };

      User.findOne.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(userService.loginUser(loginData)).rejects.toThrow(
        "Account is deactivated"
      );
    });

    it("should throw error if password is invalid", async () => {
      // Arrange
      const loginData = userFixtures.loginData;
      const mockUser = {
        id: "user-123",
        email: loginData.email,
        is_active: true,
        checkPassword: jest.fn().mockResolvedValue(false),
      };

      User.findOne.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(userService.loginUser(loginData)).rejects.toThrow(
        "Invalid password"
      );
    });
  });

  describe("getProfile", () => {
    it("should return user profile with associations", async () => {
      // Arrange
      const userId = "user-123";
      const mockUser = {
        id: userId,
        first_name: "Test",
        last_name: "User",
        email: "test@example.com",
      };

      User.findByPk.mockResolvedValue(mockUser);

      // Act
      const result = await userService.getProfile(userId);

      // Assert
      expect(User.findByPk).toHaveBeenCalledWith(userId, {
        attributes: { exclude: ["password"] },
        include: expect.arrayContaining([
          expect.objectContaining({ as: "addresses" }),
          expect.objectContaining({ as: "body_measurements" }),
          expect.objectContaining({ as: "designer_profile" }),
          expect.objectContaining({ as: "social_profiles" }),
        ]),
      });
      expect(result).toEqual(mockUser);
    });

    it("should throw error if user not found", async () => {
      // Arrange
      const userId = "nonexistent-123";
      User.findByPk.mockResolvedValue(null);

      // Act & Assert
      await expect(userService.getProfile(userId)).rejects.toThrow(
        "User not found"
      );
    });
  });

  describe("updateProfile", () => {
    it("should update user profile successfully", async () => {
      // Arrange
      const userId = "user-123";
      const updateData = userFixtures.updateProfileData;
      const mockUser = {
        id: userId,
        first_name: "Original",
        last_name: "Name",
        phone: "+5511999999999",
        preferred_language: "pt-br",
        preferred_currency: "BRL",
        update: jest.fn().mockResolvedValue(true),
      };

      User.findByPk.mockResolvedValue(mockUser);

      // Act
      const result = await userService.updateProfile(userId, updateData);

      // Assert
      expect(User.findByPk).toHaveBeenCalledWith(userId);
      expect(mockUser.update).toHaveBeenCalledWith(updateData);
      expect(result.password).toBeUndefined();
    });

    it("should throw error if user not found", async () => {
      // Arrange
      const userId = "nonexistent-123";
      const updateData = userFixtures.updateProfileData;
      User.findByPk.mockResolvedValue(null);

      // Act & Assert
      await expect(
        userService.updateProfile(userId, updateData)
      ).rejects.toThrow("User not found");
    });
  });

  describe("changePassword", () => {
    it("should change password successfully", async () => {
      // Arrange
      const userId = "user-123";
      const passwordData = {
        current_password: "oldpassword",
        new_password: "newpassword123",
      };
      const mockUser = {
        id: userId,
        checkPassword: jest.fn().mockResolvedValue(true),
        update: jest.fn().mockResolvedValue(true),
      };

      User.findByPk.mockResolvedValue(mockUser);

      // Act
      const result = await userService.changePassword(userId, passwordData);

      // Assert
      expect(User.findByPk).toHaveBeenCalledWith(userId);
      expect(mockUser.checkPassword).toHaveBeenCalledWith(
        passwordData.current_password
      );
      expect(mockUser.update).toHaveBeenCalledWith({
        password: passwordData.new_password,
      });
      expect(result).toEqual({ message: "Password changed successfully" });
    });

    it("should throw error if current password is incorrect", async () => {
      // Arrange
      const userId = "user-123";
      const passwordData = {
        current_password: "wrongpassword",
        new_password: "newpassword123",
      };
      const mockUser = {
        id: userId,
        checkPassword: jest.fn().mockResolvedValue(false),
      };

      User.findByPk.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(
        userService.changePassword(userId, passwordData)
      ).rejects.toThrow("Current password is incorrect");
    });
  });

  describe("deactivateAccount", () => {
    it("should deactivate account successfully", async () => {
      // Arrange
      const userId = "user-123";
      User.update.mockResolvedValue([1]);

      // Act
      const result = await userService.deactivateAccount(userId);

      // Assert
      expect(User.update).toHaveBeenCalledWith(
        { is_active: false },
        { where: { id: userId } }
      );
      expect(result).toEqual({ message: "Account deactivated successfully" });
    });
  });
});
