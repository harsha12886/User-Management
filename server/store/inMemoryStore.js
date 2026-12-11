const crypto = require('crypto');
const { USER_ROLES, USER_STATUSES, EMAIL_REGEX } = require('../models/User');

class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const generateObjectId = () => crypto.randomBytes(12).toString('hex');

const seedUsers = () => {
  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();

  return [
    {
      _id: generateObjectId(),
      name: 'Aarav Mehta',
      email: 'aarav.mehta@company.com',
      role: 'Admin',
      department: 'Platform Engineering',
      status: 'Active',
      phone: '+1 (415) 890-2314',
      createdAt: hoursAgo(96),
      updatedAt: hoursAgo(4),
    },
    {
      _id: generateObjectId(),
      name: 'Elena Rostova',
      email: 'elena.rostova@company.com',
      role: 'Manager',
      department: 'Product Engineering',
      status: 'Active',
      phone: '+1 (415) 890-4410',
      createdAt: hoursAgo(72),
      updatedAt: hoursAgo(12),
    },
    {
      _id: generateObjectId(),
      name: 'Marcus Vance',
      email: 'marcus.vance@company.com',
      role: 'Developer',
      department: 'Core Infrastructure',
      status: 'Active',
      phone: '+1 (650) 312-9981',
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(8),
    },
    {
      _id: generateObjectId(),
      name: 'Priya Nair',
      email: 'priya.nair@company.com',
      role: 'Developer',
      department: 'Design Systems',
      status: 'Pending',
      phone: '+1 (206) 745-1820',
      createdAt: hoursAgo(24),
      updatedAt: hoursAgo(2),
    },
    {
      _id: generateObjectId(),
      name: "Liam O'Connor",
      email: 'liam.oconnor@company.com',
      role: 'Intern',
      department: 'Engineering',
      status: 'Inactive',
      phone: '+1 (312) 558-0432',
      createdAt: hoursAgo(16),
      updatedAt: hoursAgo(1),
    },
  ];
};

let users = seedUsers();

const normalizeAndValidate = (payload, { isUpdate = false } = {}) => {
  const errors = [];
  const cleaned = {};

  if (!isUpdate || payload.name !== undefined) {
    const name = typeof payload.name === 'string' ? payload.name.trim() : '';
    if (!name) {
      errors.push('Name is required');
    } else {
      cleaned.name = name;
    }
  }

  if (!isUpdate || payload.email !== undefined) {
    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (!email) {
      errors.push('Email is required');
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push('Please provide a valid email address');
    } else {
      cleaned.email = email;
    }
  }

  if (payload.role !== undefined) {
    if (!USER_ROLES.includes(payload.role)) {
      errors.push(`Role must be one of: ${USER_ROLES.join(', ')}`);
    } else {
      cleaned.role = payload.role;
    }
  } else if (!isUpdate) {
    cleaned.role = 'Intern';
  }

  if (payload.department !== undefined) {
    const dept = typeof payload.department === 'string' ? payload.department.trim() : '';
    cleaned.department = dept || 'Engineering';
  } else if (!isUpdate) {
    cleaned.department = 'Engineering';
  }

  if (payload.status !== undefined) {
    if (!USER_STATUSES.includes(payload.status)) {
      errors.push(`Status must be one of: ${USER_STATUSES.join(', ')}`);
    } else {
      cleaned.status = payload.status;
    }
  } else if (!isUpdate) {
    cleaned.status = 'Active';
  }

  if (payload.phone !== undefined) {
    cleaned.phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  } else if (!isUpdate) {
    cleaned.phone = '';
  }

  if (errors.length > 0) {
    throw new HttpError(400, errors[0], errors);
  }

  return cleaned;
};

const inMemoryStore = {
  async find({ search, role, status } = {}) {
    let results = [...users];

    if (search && typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      results = results.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.department && u.department.toLowerCase().includes(q)) ||
          (u.phone && u.phone.toLowerCase().includes(q))
      );
    }

    if (role && role !== 'All') {
      results = results.filter((u) => u.role === role);
    }

    if (status && status !== 'All') {
      results = results.filter((u) => u.status === status);
    }

    return results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async findById(id) {
    return users.find((u) => u._id === id) || null;
  },

  async create(payload) {
    const cleaned = normalizeAndValidate(payload, { isUpdate: false });
    const duplicate = users.find((u) => u.email === cleaned.email);
    if (duplicate) {
      throw new HttpError(409, `A user with email "${cleaned.email}" already exists.`);
    }

    const timestamp = new Date().toISOString();
    const newUser = {
      _id: generateObjectId(),
      ...cleaned,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    users.unshift(newUser);
    return { ...newUser };
  },

  async updateById(id, payload) {
    const index = users.findIndex((u) => u._id === id);
    if (index === -1) {
      return null;
    }

    const cleaned = normalizeAndValidate(payload, { isUpdate: true });
    if (cleaned.email) {
      const duplicate = users.find((u) => u.email === cleaned.email && u._id !== id);
      if (duplicate) {
        throw new HttpError(409, `A user with email "${cleaned.email}" already exists.`);
      }
    }

    const updatedUser = {
      ...users[index],
      ...cleaned,
      updatedAt: new Date().toISOString(),
    };
    users[index] = updatedUser;
    return { ...updatedUser };
  },

  async deleteById(id) {
    const index = users.findIndex((u) => u._id === id);
    if (index === -1) {
      return null;
    }
    const [deleted] = users.splice(index, 1);
    return { ...deleted };
  },

  async count() {
    return users.length;
  },

  reset() {
    users = seedUsers();
  },
};

module.exports = {
  inMemoryStore,
  HttpError,
};
