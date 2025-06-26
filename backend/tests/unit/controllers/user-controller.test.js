const userController = require("../../../src/controllers/user-controller");
const userService = require("../../../src/services/user-service");
const userFixtures = require("../../fixtures/user-fixtures");

// Mock do userService
jest.mock("../../../src/services/user-service");

describe("UserController", () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock do request
    mockReq = {
      body: {},
      params: {},
      query: {},
      user: { id: "user-123" },
    };

    // Mock do response
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    };
  });

  describe("register", () => {
    it("should register user successfully", async () => {
      // Arrange
      const userData = userFixtures.validUser;
      const mockUser = { id: "user-123", ...userData, password: undefined };

      mockReq.body = userData;
      userService.registerUser.mockResolvedValue(mockUser);

      // Act
      await userController.register(mockReq, mockRes);

      // Assert
      expect(userService.registerUser).toHaveBeenCalledWith(userData);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "User created successfully",
        user: mockUser,
      });
    });

    it("should handle registration error", async () => {
      // Arrange
      const userData = userFixtures.validUser;
      const error = new Error("User already exists");

      mockReq.body = userData;
      userService.registerUser.mockRejectedValue(error);

      // Act
      await userController.register(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "User already exists",
      });
    });
  });

  describe("login", () => {
    it("should login user successfully", async () => {
      // Arrange
      const loginData = userFixtures.loginData;
      const mockResult = {
        user: { id: "user-123", email: loginData.email },
        token: "jwt-token-123",
      };

      mockReq.body = loginData;
      userService.loginUser.mockResolvedValue(mockResult);

      // Act
      await userController.login(mockReq, mockRes);

      // Assert
      expect(userService.loginUser).toHaveBeenCalledWith(loginData);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Login successful",
        user: mockResult.user,
        token: mockResult.token,
      });
    });

    it("should handle login error", async () => {
      // Arrange
      const loginData = userFixtures.loginData;
      const error = new Error("Invalid credentials");

      mockReq.body = loginData;
      userService.loginUser.mockRejectedValue(error);

      // Act
      await userController.login(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Invalid credentials",
      });
    });
  });

  describe("getProfile", () => {
    it("should get user profile successfully", async () => {
      // Arrange
      const mockUser = {
        id: "user-123",
        first_name: "Test",
        last_name: "User",
        email: "test@example.com",
      };

      userService.getProfile.mockResolvedValue(mockUser);

      // Act
      await userController.getProfile(mockReq, mockRes);

      // Assert
      expect(userService.getProfile).toHaveBeenCalledWith("user-123");
      expect(mockRes.json).toHaveBeenCalledWith(mockUser);
    });

    it("should handle user not found error", async () => {
      // Arrange
      const error = new Error("User not found");
      userService.getProfile.mockRejectedValue(error);

      // Act
      await userController.getProfile(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "User not found",
      });
    });

    it("should handle other errors", async () => {
      // Arrange
      const error = new Error("Database error");
      userService.getProfile.mockRejectedValue(error);

      // Act
      await userController.getProfile(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Database error",
      });
    });
  });

  describe("updateProfile", () => {
    it("should update user profile successfully", async () => {
      // Arrange
      const updateData = userFixtures.updateProfileData;
      const mockUser = {
        id: "user-123",
        ...updateData,
        password: undefined,
      };

      mockReq.body = updateData;
      userService.updateProfile.mockResolvedValue(mockUser);

      // Act
      await userController.updateProfile(mockReq, mockRes);

      // Assert
      expect(userService.updateProfile).toHaveBeenCalledWith(
        "user-123",
        updateData
      );
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Profile updated successfully",
        user: mockUser,
      });
    });

    it("should handle user not found error", async () => {
      // Arrange
      const updateData = userFixtures.updateProfileData;
      const error = new Error("User not found");

      mockReq.body = updateData;
      userService.updateProfile.mockRejectedValue(error);

      // Act
      await userController.updateProfile(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "User not found",
      });
    });
  });

  describe("addAddress", () => {
    it("should add address successfully", async () => {
      // Arrange
      const addressData = userFixtures.addressData;
      const mockAddress = {
        id: "address-123",
        ...addressData,
      };

      mockReq.body = addressData;
      userService.addAddress.mockResolvedValue(mockAddress);

      // Act
      await userController.addAddress(mockReq, mockRes);

      // Assert
      expect(userService.addAddress).toHaveBeenCalledWith(
        "user-123",
        addressData
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Address added successfully",
        address: mockAddress,
      });
    });

    it("should handle add address error", async () => {
      // Arrange
      const addressData = userFixtures.addressData;

      mockReq.body = addressData;
      userService.addAddress.mockRejectedValue(new Error("Invalid address"));

      // Act
      await userController.addAddress(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Failed to add address",
      });
    });
  });

  describe("addBodyMeasurements", () => {
    it("should add body measurements successfully", async () => {
      // Arrange
      const measurementsData = userFixtures.bodyMeasurementsData;
      const mockMeasurements = {
        id: "measurements-123",
        ...measurementsData,
      };

      mockReq.body = measurementsData;
      userService.addBodyMeasurements.mockResolvedValue(mockMeasurements);

      // Act
      await userController.addBodyMeasurements(mockReq, mockRes);

      // Assert
      expect(userService.addBodyMeasurements).toHaveBeenCalledWith(
        "user-123",
        measurementsData
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Body measurements added successfully",
        measurements: mockMeasurements,
      });
    });
  });

  describe("listUsers", () => {
    it("should list users successfully", async () => {
      // Arrange
      const query = { page: 1, limit: 10 };
      const mockResult = {
        users: [
          { id: "user-1", first_name: "User 1" },
          { id: "user-2", first_name: "User 2" },
        ],
        pagination: {
          total: 2,
          page: 1,
          limit: 10,
          pages: 1,
        },
      };

      mockReq.query = query;
      userService.listUsers.mockResolvedValue(mockResult);

      // Act
      await userController.listUsers(mockReq, mockRes);

      // Assert
      expect(userService.listUsers).toHaveBeenCalledWith(query);
      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });
  });

  describe("getUser", () => {
    it("should get user by id successfully", async () => {
      // Arrange
      const userId = "user-123";
      const mockUser = {
        id: userId,
        first_name: "Test",
        last_name: "User",
      };

      mockReq.params.id = userId;
      userService.getUser.mockResolvedValue(mockUser);

      // Act
      await userController.getUser(mockReq, mockRes);

      // Assert
      expect(userService.getUser).toHaveBeenCalledWith(userId);
      expect(mockRes.json).toHaveBeenCalledWith(mockUser);
    });

    it("should handle user not found error", async () => {
      // Arrange
      const userId = "nonexistent-123";
      const error = new Error("User not found");

      mockReq.params.id = userId;
      userService.getUser.mockRejectedValue(error);

      // Act
      await userController.getUser(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "User not found",
      });
    });
  });

  describe("changePassword", () => {
    it("should change password successfully", async () => {
      // Arrange
      const passwordData = {
        current_password: "oldpassword",
        new_password: "newpassword123",
      };
      const mockResult = { message: "Password changed successfully" };

      mockReq.body = passwordData;
      userService.changePassword.mockResolvedValue(mockResult);

      // Act
      await userController.changePassword(mockReq, mockRes);

      // Assert
      expect(userService.changePassword).toHaveBeenCalledWith(
        "user-123",
        passwordData
      );
      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });

    it("should handle password change error", async () => {
      // Arrange
      const passwordData = {
        current_password: "wrongpassword",
        new_password: "newpassword123",
      };
      const error = new Error("Current password is incorrect");

      mockReq.body = passwordData;
      userService.changePassword.mockRejectedValue(error);

      // Act
      await userController.changePassword(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Current password is incorrect",
      });
    });
  });

  describe("deactivateAccount", () => {
    it("should deactivate account successfully", async () => {
      // Arrange
      const mockResult = { message: "Account deactivated successfully" };
      userService.deactivateAccount.mockResolvedValue(mockResult);

      // Act
      await userController.deactivateAccount(mockReq, mockRes);

      // Assert
      expect(userService.deactivateAccount).toHaveBeenCalledWith("user-123");
      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });

    it("should handle deactivation error", async () => {
      // Arrange
      userService.deactivateAccount.mockRejectedValue(
        new Error("Database error")
      );

      // Act
      await userController.deactivateAccount(mockReq, mockRes);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Failed to deactivate account",
      });
    });
  });
});
