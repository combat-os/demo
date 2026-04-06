const authService = require('../../src/modules/auth/auth.service');
const authRepository = require('../../src/modules/auth/auth.repository');
const { comparePassword } = require('../../src/utils/hash.util');
const AppError = require('../../src/core/errors/app-error');

jest.mock('../../src/modules/auth/auth.repository');
jest.mock('../../src/utils/hash.util');
jest.mock('../../src/utils/token.util', () => ({
  generateAccessToken: jest.fn(() => 'mock-access-token'),
  generateRefreshToken: jest.fn(() => 'mock-refresh-token'),
  getRefreshTokenExpiry: jest.fn(() => new Date()),
  verifyRefreshToken: jest.fn(),
}));
jest.mock('../../src/services/cache.service');

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('harus berhasil login dengan kredensial yang valid', async () => {
      const mockUser = { id: '1', nrp: 'TNI001', nama: 'Test', email: 'test@test.com', role: 'PRAJURIT', isActive: true, password: 'hashed' };
      authRepository.findByNrp.mockResolvedValue(mockUser);
      comparePassword.mockResolvedValue(true);
      authRepository.saveRefreshToken.mockResolvedValue({});

      const result = await authService.login({ nrp: 'TNI001', password: 'password123' });
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.nrp).toBe('TNI001');
    });

    it('harus melempar error jika NRP tidak ditemukan', async () => {
      authRepository.findByNrp.mockResolvedValue(null);
      await expect(authService.login({ nrp: 'WRONG', password: 'pass' }))
        .rejects.toBeInstanceOf(AppError);
    });

    it('harus melempar error jika password salah', async () => {
      const mockUser = { id: '1', nrp: 'TNI001', isActive: true, password: 'hashed' };
      authRepository.findByNrp.mockResolvedValue(mockUser);
      comparePassword.mockResolvedValue(false);
      await expect(authService.login({ nrp: 'TNI001', password: 'wrong' }))
        .rejects.toBeInstanceOf(AppError);
    });

    it('harus melempar error jika akun tidak aktif', async () => {
      authRepository.findByNrp.mockResolvedValue({ id: '1', nrp: 'TNI001', isActive: false, password: 'hashed' });
      await expect(authService.login({ nrp: 'TNI001', password: 'pass' }))
        .rejects.toBeInstanceOf(AppError);
    });
  });
});
