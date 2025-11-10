import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';
export function authMiddleware(req,res,next){
  const h = req.headers.authorization;
  if(!h) return res.status(401).json({ error: 'no auth' });
  const parts = h.split(' ');
  if(parts.length!==2) return res.status(401).json({ error: 'bad auth' });
  try{
    const payload = jwt.verify(parts[1], JWT_SECRET);
    req.user = payload;
    return next();
  }catch(e){
    return res.status(401).json({ error: 'invalid token' });
  }
}
