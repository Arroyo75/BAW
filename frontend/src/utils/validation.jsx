export const validateInput = (field, value, rules, formData) => {
  if (rules.required && !value) 
    return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;

  if (rules.min && value.length < rules.min) 
    return `${field.charAt(0).toUpperCase() + field.slice(1)} must be at least ${rules.min} characters`;

  if (rules.max && value.length > rules.max) 
    return `${field.charAt(0).toUpperCase() + field.slice(1)} must be at most ${rules.max} characters`;

  if (rules.match && value !== formData[rules.match]) 
    return `${field.charAt(0).toUpperCase() + field.slice(1)} does not match ${rules.match}`;

  if (rules.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) 
      return "Invalid email address";
  }
  if (rules.strong) {
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/;

    if (!strongPasswordRegex.test(value)){
      return "Password must contain uppercase, lowercase, number and special character"
    }
  }

  if (rules.type === "number") {
    const num = Number(value);
    
    if (Number.isNaN(num))
      return `${field} must be a number`;

    if (rules.min !== undefined && num < rules.min)
      return `${field} must be at least ${rules.min}`;

    if (rules.max !== undefined && num > rules.max)
      return `${field} must be at most ${rules.max}`;

    return "";
  }

  return "";
};