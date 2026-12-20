import createHttpError from 'http-errors';
import {
  registerUser,
  refreshUsersSession,
  logoutUser,
  loginUser,
} from '../services/auth.js';
import { THIRTY_DAYS, BASE_URL_USER_PHOTO } from '../constants/index.js';
import { UsersCollection } from '../db/models/user.js';
import { sendUserStatusToClients } from '../utils/socket.js';
import { SessionsCollection } from '../db/models/session.js';

const setupSession = (res, session) => {
  res.cookie('refreshToken', session.refreshToken, {
    httpOnly: true,
    secure: true,
    expires: new Date(Date.now() + THIRTY_DAYS),
    sameSite: 'None',
  });
  res.cookie('sessionId', session._id, {
    httpOnly: true,
    secure: true,
    expires: new Date(Date.now() + THIRTY_DAYS),
    sameSite: 'None',
  });
};

export const registerUserController = async (req, res) => {
  const { name, email, password } = req.body;

  const photoUrl = BASE_URL_USER_PHOTO;

  if (!name || !email || !password) {
    throw createHttpError(
      400,
      'Missing required fields: name, email or password',
    );
  }

  await registerUser({ name, email, photo: photoUrl, password });

  res.status(201).json({
    status: 201,
    message: 'Successfully registered a user!',
  });
};

export const loginUserController = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw createHttpError(400, 'Missing required fields: email or password');
  }

  const session = await loginUser({ email, password });
  const user = await UsersCollection.findById(session.userId);

  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  setupSession(res, session);

  sendUserStatusToClients(user._id, 'online');

  res.json({
    status: 200,
    message: 'Successfully logged in an user!',
    data: {
      accessToken: session.accessToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        photo: user.photo,
        status: user.status,
      },
    },
  });
};

export const refreshUserSessionController = async (req, res) => {
  const session = await refreshUsersSession({
    sessionId: req.cookies.sessionId,
    refreshToken: req.cookies.refreshToken,
  });

  const user = await UsersCollection.findById(session.userId);

  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  setupSession(res, session);

  res.json({
    status: 200,
    message: 'Successfully refreshed a session!',
    data: {
      accessToken: session.accessToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        photo: user.photo,
        status: user.status,
      },
    },
  });
};

export const logoutUserController = async (req, res) => {
  const sessionId = req.cookies.sessionId;

  if (sessionId) {
    const session = await SessionsCollection.findById(sessionId);
    if (session) {
      await UsersCollection.updateOne(
        { _id: session.userId },
        { status: 'offline' },
      );
      sendUserStatusToClients(session.userId, 'offline');
    }
    await logoutUser(sessionId);
  }

  res.clearCookie('sessionId', {
    httpOnly: true,
    secure: true,
    sameSite: 'None',
  });
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: true,
    sameSite: 'None',
  });

  res.status(204).send();
};
