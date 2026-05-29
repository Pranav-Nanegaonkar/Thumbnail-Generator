import { Request, Response, NextFunction } from "express";

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { userId, isLoggedIn } = req.session;

  if (!isLoggedIn || !userId) {
    return res.status(401).json({ message: "User not logged in" });
  }

  next();
};
