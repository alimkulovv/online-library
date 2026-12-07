
import { ref } from 'vue'

export function useFormValidation() {
  const errors = ref({})

  function validateEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email)) {
      errors.value.email = 'Введите корректный email'
      return false
    }

    delete errors.value.email
    return true
  }

  function validatePassword(password) {
    if (password.length < 6) {
      errors.value.password = 'Пароль должен содержать минимум 6 символов'
      return false
    }

    delete errors.value.password
    return true
  }

  function validateConfirm(password, confirm) {
    if (password !== confirm) {
      errors.value.confirm = 'Пароли не совпадают'
      return false
    }

    delete errors.value.confirm
    return true
  }

  return {
    errors,
    validateEmail,
    validatePassword,
    validateConfirm
  }
}
