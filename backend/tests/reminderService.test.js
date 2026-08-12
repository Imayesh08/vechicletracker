const {
  parseDate,
  daysBetween,
  addDays,
  getExpiryStatus,
  checkServiceDue,
  checkInsuranceExpiry,
  checkPucExpiry,
  evaluateVehicleReminders,
  THRESHOLDS,
} = require('../src/services/reminderService');

describe('reminderService', () => {
  const today = new Date('2026-08-12');

  describe('parseDate', () => {
    it('parses valid ISO date strings', () => {
      const d = parseDate('2027-01-12');
      expect(d).toBeInstanceOf(Date);
      expect(d.getFullYear()).toBe(2027);
    });

    it('returns null for invalid dates', () => {
      expect(parseDate(null)).toBeNull();
      expect(parseDate('invalid')).toBeNull();
    });
  });

  describe('daysBetween', () => {
    it('calculates days between two dates', () => {
      const from = new Date('2026-08-01');
      const to = new Date('2026-08-15');
      expect(daysBetween(from, to)).toBe(14);
    });

    it('returns negative for past dates', () => {
      const from = new Date('2026-08-15');
      const to = new Date('2026-08-01');
      expect(daysBetween(from, to)).toBe(-14);
    });
  });

  describe('getExpiryStatus', () => {
    it('returns valid when expiry is far in the future', () => {
      const status = getExpiryStatus('2027-06-01', [30, 7], today);
      expect(status.status).toBe('valid');
      expect(status.label).toBe('Valid');
    });

    it('returns expiring_soon within warning window', () => {
      const status = getExpiryStatus('2026-08-20', [30, 7], today);
      expect(status.status).toBe('expiring_soon');
      expect(status.daysRemaining).toBe(7);
    });

    it('returns expired for past dates', () => {
      const status = getExpiryStatus('2026-07-01', [30, 7], today);
      expect(status.status).toBe('expired');
      expect(status.daysRemaining).toBeLessThan(0);
    });
  });

  describe('checkServiceDue — date threshold', () => {
    const serviceRecord = {
      next_service_due_date: '2027-01-12',
      next_service_due_mileage: 52000,
    };

    it('does not trigger when well before due date and mileage', () => {
      const result = checkServiceDue(serviceRecord, 42500, today);
      expect(result).toBeNull();
    });

    it('triggers when within 14 days of due date', () => {
      const nearDue = new Date('2026-12-30');
      const result = checkServiceDue(serviceRecord, 42500, nearDue);
      expect(result).not.toBeNull();
      expect(result.type).toBe('service');
      expect(result.triggers.some((t) => t.reason === 'date')).toBe(true);
    });

    it('triggers when overdue by date', () => {
      const overdue = new Date('2027-02-01');
      const result = checkServiceDue(serviceRecord, 42500, overdue);
      expect(result).not.toBeNull();
      expect(result.status).toBe('expired');
      expect(result.triggers[0].overdue).toBe(true);
    });
  });

  describe('checkServiceDue — mileage threshold', () => {
    const serviceRecord = {
      next_service_due_date: '2027-01-12',
      next_service_due_mileage: 52000,
    };

    it('triggers when within 500 km of due mileage', () => {
      const result = checkServiceDue(serviceRecord, 51600, today);
      expect(result).not.toBeNull();
      expect(result.triggers.some((t) => t.reason === 'mileage')).toBe(true);
    });

    it('triggers when overdue by mileage', () => {
      const result = checkServiceDue(serviceRecord, 53000, today);
      expect(result).not.toBeNull();
      expect(result.status).toBe('expired');
      expect(result.triggers.some((t) => t.overdue)).toBe(true);
    });

    it('does not trigger when mileage is far below threshold', () => {
      const result = checkServiceDue(serviceRecord, 40000, today);
      expect(result).toBeNull();
    });
  });

  describe('checkInsuranceExpiry', () => {
    const insurance = {
      provider: 'ICICI Lombard',
      expiry_date: '2027-03-31',
    };

    it('returns null when insurance is valid', () => {
      expect(checkInsuranceExpiry(insurance, today)).toBeNull();
    });

    it('triggers 30 days before expiry', () => {
      const warningDay = new Date('2027-03-05');
      const result = checkInsuranceExpiry(insurance, warningDay);
      expect(result).not.toBeNull();
      expect(result.type).toBe('insurance');
      expect(result.status).toBe('expiring_soon');
    });

    it('returns expired after expiry date', () => {
      const afterExpiry = new Date('2027-04-15');
      const result = checkInsuranceExpiry(insurance, afterExpiry);
      expect(result.status).toBe('expired');
    });
  });

  describe('checkPucExpiry', () => {
    const puc = {
      certificate_number: 'PUC-MH12-2026-789',
      expiry_date: '2026-12-01',
    };

    it('returns null when PUC is valid', () => {
      expect(checkPucExpiry(puc, today)).toBeNull();
    });

    it('triggers 15 days before PUC expiry', () => {
      const warningDay = new Date('2026-11-20');
      const result = checkPucExpiry(puc, warningDay);
      expect(result).not.toBeNull();
      expect(result.type).toBe('puc');
      expect(result.status).toBe('expiring_soon');
    });

    it('triggers 3 days before PUC expiry', () => {
      const warningDay = new Date('2026-11-29');
      const result = checkPucExpiry(puc, warningDay);
      expect(result).not.toBeNull();
      expect(result.daysRemaining).toBe(1);
    });

    it('returns expired after PUC expiry', () => {
      const afterExpiry = new Date('2026-12-05');
      const result = checkPucExpiry(puc, afterExpiry);
      expect(result.status).toBe('expired');
    });
  });

  describe('evaluateVehicleReminders', () => {
    const vehicle = { id: 1, current_mileage: 42500 };
    const latestService = {
      next_service_due_date: '2027-01-12',
      next_service_due_mileage: 52000,
    };
    const insurance = { expiry_date: '2027-03-31' };
    const puc = { expiry_date: '2026-12-01' };

    it('returns empty array when nothing is due', () => {
      const reminders = evaluateVehicleReminders(vehicle, latestService, insurance, puc, today);
      expect(reminders).toHaveLength(0);
    });

    it('returns multiple reminders when multiple items are due', () => {
      const nearPucExpiry = new Date('2026-11-25');
      const reminders = evaluateVehicleReminders(vehicle, latestService, insurance, puc, nearPucExpiry);
      expect(reminders.length).toBeGreaterThanOrEqual(1);
      expect(reminders.some((r) => r.type === 'puc')).toBe(true);
    });
  });

  describe('THRESHOLDS config', () => {
    it('has expected default values', () => {
      expect(THRESHOLDS.service.daysBeforeDue).toBe(14);
      expect(THRESHOLDS.service.kmBeforeDue).toBe(500);
      expect(THRESHOLDS.insurance.warningDays).toEqual([30, 7]);
      expect(THRESHOLDS.puc.warningDays).toEqual([15, 3]);
    });
  });
});
