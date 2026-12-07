
<script>
import { message } from 'ant-design-vue'
import { useFormValidation } from '../composables/useFormValidation'

export default {
  data() {
    return {
      form: {
        username: '',
        email: '',
        password: '',
        confirm: ''
      },
      loading: false,
      error: '',
      validation: null
    }
  },

  created() {
    this.validation = useFormValidation()
  },

  computed: {
    isFormValid() {
      return (
        this.form.username.trim() !== '' &&
        this.form.email.trim() !== '' &&
        this.form.password.length >= 6 &&
        this.form.confirm === this.form.password
      )
    }
  },

  methods: {
    checkConfirm(rule, value) {
      if (value === this.form.password) {
        return Promise.resolve()
      }

      return Promise.reject('Пароли не совпадают')
    },

    onRegister() {
      this.loading = true
      this.error = ''

      try {
        // Проверяем данные через Composable
        const emailValid = this.validation.validateEmail(
          this.form.email.trim()
        )

        const passwordValid = this.validation.validatePassword(
          this.form.password
        )

        const confirmValid = this.validation.validateConfirm(
          this.form.password,
          this.form.confirm
        )

        if (!emailValid || !passwordValid || !confirmValid) {
          this.error = 'Проверьте правильность введённых данных'
          return
        }

        // Получаем сохранённых пользователей
        const savedUsers = JSON.parse(
          localStorage.getItem('registeredUsers') || '[]'
        )

        const username = this.form.username.trim()
        const email = this.form.email.trim().toLowerCase()

        // Проверяем, существует ли пользователь
        const exists = savedUsers.some(user =>
          user.username.toLowerCase() === username.toLowerCase() ||
          user.email.toLowerCase() === email
        )

        if (exists) {
          this.error = 'Такой логин или email уже зарегистрирован'
          return
        }

        // Создаём нового пользователя
        const newUser = {
          id: Date.now(),
          username: username,
          email: email,
          password: this.form.password
        }

        savedUsers.push(newUser)

        // Сохраняем в localStorage
        localStorage.setItem(
          'registeredUsers',
          JSON.stringify(savedUsers)
        )

        message.success('Регистрация прошла успешно!')

        // Переходим на страницу входа
        this.$router.push('/login')

      } catch (error) {
        this.error = 'Не удалось зарегистрироваться'
        console.error('Ошибка регистрации:', error)
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<template>
  <a-card
    title="Регистрация"
    style="max-width: 400px; margin: 60px auto"
  >
    <a-alert
      v-if="error"
      :message="error"
      type="error"
      show-icon
      style="margin-bottom: 16px"
    />

    <a-form
      :model="form"
      layout="vertical"
      @finish="onRegister"
    >
      <a-form-item
        label="Логин"
        name="username"
        :rules="[
          { required: true, message: 'Введите логин' }
        ]"
      >
        <a-input v-model:value="form.username" />
      </a-form-item>

      <a-form-item
        label="Email"
        name="email"
        :rules="[
          { required: true, message: 'Введите email' },
          { type: 'email', message: 'Введите корректный email' }
        ]"
      >
        <a-input v-model:value="form.email" />
      </a-form-item>

      <a-form-item
        label="Пароль"
        name="password"
        :rules="[
          { required: true, message: 'Введите пароль' },
          { min: 6, message: 'Минимум 6 символов' }
        ]"
      >
        <a-input-password v-model:value="form.password" />
      </a-form-item>

      <a-form-item
        label="Повторите пароль"
        name="confirm"
        :rules="[
          { required: true, message: 'Повторите пароль' },
          { validator: checkConfirm }
        ]"
      >
        <a-input-password v-model:value="form.confirm" />
      </a-form-item>

      <a-button
        type="primary"
        html-type="submit"
        block
        :loading="loading"
        :disabled="!isFormValid"
      >
        Зарегистрироваться
      </a-button>
    </a-form>

    <p style="margin-top: 16px">
      Уже есть аккаунт?
      <router-link to="/login">Войти</router-link>
    </p>
  </a-card>
</template>
