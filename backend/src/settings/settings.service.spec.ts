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
  beforeEach(() => jest.resetAllMocks());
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
  it('set refuses a bad value and writes nothing', async () => {
    setting.findFirst.mockResolvedValue({ version: 1 });
    await expect(svc.set('fine_per_day', 'abc')).rejects.toThrow(
      ValidationError,
    );
    await expect(svc.set('fine_per_day', '-1')).rejects.toThrow(
      ValidationError,
    );
    await expect(svc.set('loan_days', '0')).rejects.toThrow(ValidationError);
    await expect(svc.set('fine_currency', 'rupees')).rejects.toThrow(
      ValidationError,
    );
    expect(setting.create).not.toHaveBeenCalled();
  });
  it('set accepts a good value for a known key', async () => {
    setting.findFirst.mockResolvedValue({ version: 1 });
    setting.create.mockResolvedValue({});
    await svc.set('loan_days', '21');
    await svc.set('fine_per_day', '0.75');
    expect(setting.create).toHaveBeenNthCalledWith(1, {
      data: { key: 'loan_days', value: '21', version: 2 },
    });
    expect(setting.create).toHaveBeenNthCalledWith(2, {
      data: { key: 'fine_per_day', value: '0.75', version: 2 },
    });
  });
  it('set checks the key exists before it checks the value', async () => {
    setting.findFirst.mockResolvedValue(null);
    await expect(svc.set('nope', 'abc')).rejects.toThrow(NotFoundError);
  });
  it('set throws NotFoundError for an unkown key', async () => {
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
