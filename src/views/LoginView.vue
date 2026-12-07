
<script>
import { useAuthStore } from '../store/auth'

export default {
  data() {
    return {
      form: {
        username: '',
        password: ''
      },
      auth: null
    }
  },

  created() {
    this.auth = useAuthStore()
  },

  methods: {
    async onLogin() {
      console.log('Кнопка входа сработала')

      try {
        await this.auth.login(
          this.form.username,
          this.form.password
        )

        console.log('Авторизация успешна')
        await this.$router.push('/')
      } catch (error) {
        console.error('Ошибка входа:', error)
      }
    }
  }
}
</script>

<template>
  <a-card title="Вход" style="max-width: 400px; margin: 60px auto">
    <a-alert
      v-if="auth && auth.error"
      :message="auth.error"
      type="error"
      show-icon
    />

    <a-form
      :model="form"
      layout="vertical"
      @finish="onLogin"
    >
      <a-form-item
        label="Логин"
        name="username"
        :rules="[{ required: true, message: 'Введите логин' }]"
      >
        <a-input v-model:value="form.username" />
      </a-form-item>

      <a-form-item
        label="Пароль"
        name="password"
        :rules="[
          { required: true, min: 6, message: 'Минимум 6 символов' }
        ]"
      >
        <a-input-password v-model:value="form.password" />
      </a-form-item>

      <a-button
        type="primary"
        html-type="submit"
        block
        :loading="auth && auth.loading"
      >
        Войти
      </a-button>
    </a-form>
  </a-card>
</template>
