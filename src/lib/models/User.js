import mongoose from 'mongoose';

const { Schema } = mongoose;

const UserSchema = new Schema({
  username: { type: String, required: true },
  password: { type: String, required: true },
  name: { type: String, required: false },
  links: { type: Array, required: false },
  description: { type: String, required: false },
  image: { type: String, required: false },
  background: { type: String, required: false },
  options: { type: Array, required: false },
});

UserSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id;
    delete returnedObject._id;
    delete returnedObject.__v;
    delete returnedObject.password;
  },
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);

export default User;
