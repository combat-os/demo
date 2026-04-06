const userService = require('../../src/modules/user/user.service');
const userRepository = require('../../src/modules/user/user.repository');
const { hashPassword } = require('../../src/utils/hash.util');
const AppError = require('../../src/core/errors/app-error');

jest.mock('../../src/modules/user/user.repository');
jest.mock('../../src/utils/hash.util');
jest.mock('../../src/services/email.service', () => ({
  sendWelcomeEmail: jest.fn().mockResolvedValue(undefined),
  sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
  sendEmail: jest.fn().mockResolvedValue(undefined),
}));

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('harus berhasil membuat user baru', async () => {
      userRepository.findByNrp.mockResolvedValue(null);
      userRepository.findByEmail.mockResolvedValue(null);
      hashPassword.mockResolvedValue('hashed_password');
      userRepository.create.mockResolvedValue({ id: '1', nrp: 'TNI001', nama: 'Test', email: 'test@test.com', role: 'PRAJURIT', isActive: true, createdAt: new Date(), updatedAt: new Date(), password: 'hashed' });

      const result = await userService.create({ nrp: 'TNI001', nama: 'Test', email: 'test@test.com', password: 'password123' });
      expect(result).not.toHaveProperty('password');
      expect(userRepository.create).toHaveBeenCalled();
    });

    it('harus melempar error jika NRP sudah ada', async () => {
      userRepository.findByNrp.mockResolvedValue({ id: '1' });
      await expect(userService.create({ nrp: 'TNI001', nama: 'Test', email: 'test@test.com', password: 'pass' }))
        .rejects.toBeInstanceOf(AppError);
    });
  });

  describe('getById', () => {
    it('harus melempar error jika user tidak ditemukan', async () => {
      userRepository.findById.mockResolvedValue(null);
      await expect(userService.getById('nonexistent'))
        .rejects.toBeInstanceOf(AppError);
    });
  });
});
