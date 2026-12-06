import { Prisma } from '@prisma/client';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../common/exceptions';
import { PrismaService } from '../prisma/prisma.service';
import { SettingService } from './settings.service';
describe('SettingService', () => {
  const setting = {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
  };
  const svc = new SettingService({ setting } as unknown as PrismaService);
  beforeEach(() => jest.resetAllMocks);
  it('get returns the highest effective version', async () => {
    setting.findFirst.mockResolvedValue({ value: '14' });
    expect(await svc.get('loan_days')).toBe('14');
    expect(setting.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { version: 'desc' } }),
    );
  });
  it('get throws NotFoundError when the key is missing', async () => {
    setting.findFirst.mockResolvedValue(null);
    await expect(svc.get('nope')).rejects.toThrow(NotFoundError);
  });
  it('getNumber parses and rejects non-numbers', async () => {
    setting.findFirst.mockResolvedValueOnce({ value: '5' });
    expect(await svc.getNumber('k')).toBe(5);
    setting.findFirst.mockResolvedValueOnce({ value: 'abc' });
    await expect(svc.getNumber('k')).rejects.toThrow(ValidationError);
  });
  it('getDecimal keeps exact decimals', async () => {
    setting.findFirst.mockResolvedValue({ value: '0.50' });
    expect((await svc.getDecimal('fine_per_day')).toFixed(2)).toBe('0.50');
  });
  it('list is bounded and one row per key', async () => {
    setting.findMany.mockResolvedValue([]);
    await svc.list();
    expect(setting.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 100, distinct: ['key'] }),
    );
  });
  it('set inserts version + 1', async () => {
    setting.findFirst.mockResolvedValue({ version: 3 });
    setting.create.mockResolvedValue({});
    await svc.set('k', 'v');
    expect(setting.create).toHaveBeenCalledWith({
      data: { key: 'k', value: 'v', version: 4 },
    });
  });
  it('set throws NotfoundError for an unkown key', async () => {
    setting.findFirst.mockResolvedValue(null);
    await expect(svc.set('nope', 'v')).rejects.toThrow(NotFoundError);
  });
  it('set turns a concurrent insert (P2002) into a ConflictError', async () => {
    setting.findFirst.mockResolvedValue({ version: 1 });
    setting.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: '5',
      }),
    );
    await expect(svc.set('k', 'v')).rejects.toThrow(ConflictError);
  });
});
