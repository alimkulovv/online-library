
<script>
import { useAdminBooksStore } from '../store/adminBooks'
import { message } from 'ant-design-vue'

export default {
  data() {
    return {
      form: {
        title: '',
        author: '',
        category: undefined,
        cover: ''
      },
      error: ''
    }
  },

  computed: {
    store() {
      return useAdminBooksStore()
    },

    books() {
      return this.store.books
    }
  },

  methods: {
    onAdd() {
      this.error = ''

      try {
        const book = {
          title: this.form.title.trim(),
          author: this.form.author.trim(),
          category: this.form.category,
          cover: this.form.cover.trim()
        }

        this.store.addBook(book)

        message.success('Книга успешно добавлена!')

        // Очищаем форму
        this.form = {
          title: '',
          author: '',
          category: undefined,
          cover: ''
        }
      } catch (error) {
        this.error = 'Не удалось добавить книгу'
        console.error(error)
      }
    },

    onDelete(id) {
      this.store.removeBook(id)
      message.success('Книга удалена')
    }
  }
}
</script>

<template>
  <div style="max-width: 800px; margin: 30px auto">

    <a-card title="Административная панель">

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
        @finish="onAdd"
      >

        <a-form-item
          label="Название книги"
          name="title"
          :rules="[
            { required: true, message: 'Введите название книги' }
          ]"
        >
          <a-input
            v-model:value="form.title"
            placeholder="Например, Гарри Поттер"
          />
        </a-form-item>

        <a-form-item
          label="Автор"
          name="author"
          :rules="[
            { required: true, message: 'Введите автора' }
          ]"
        >
          <a-input
            v-model:value="form.author"
            placeholder="Имя автора"
          />
        </a-form-item>

        <a-form-item
          label="Категория"
          name="category"
          :rules="[
            { required: true, message: 'Выберите категорию' }
          ]"
        >
          <a-select
            v-model:value="form.category"
            placeholder="Выберите категорию"
          >
            <a-select-option value="Fiction">
              Fiction
            </a-select-option>

            <a-select-option value="Science">
              Science
            </a-select-option>

            <a-select-option value="History">
              History
            </a-select-option>

            <a-select-option value="Fantasy">
              Fantasy
            </a-select-option>

            <a-select-option value="Romance">
              Romance
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item
          label="Ссылка на обложку"
          name="cover"
        >
          <a-input
            v-model:value="form.cover"
            placeholder="https://example.com/book.jpg"
          />
        </a-form-item>

        <a-button
          type="primary"
          html-type="submit"
          block
        >
          Добавить книгу
        </a-button>

      </a-form>
    </a-card>

    <a-card
      title="Добавленные книги"
      style="margin-top: 24px"
    >

      <a-empty
        v-if="books.length === 0"
        description="Пока нет добавленных книг"
      />

      <a-list
        v-else
        :data-source="books"
        bordered
      >
        <template #renderItem="{ item }">

          <a-list-item>

            <a-list-item-meta
              :title="item.title"
              :description="item.author + ' — ' + item.category"
            >
              <template #avatar>
                <a-avatar
                  v-if="item.cover"
                  shape="square"
                  :src="item.cover"
                  :size="60"
                />
                <a-avatar
                  v-else
                  shape="square"
                  :size="60"
                >
                  Book
                </a-avatar>
              </template>
            </a-list-item-meta>

            <template #actions>
              <a-popconfirm
                title="Удалить эту книгу?"
                ok-text="Да"
                cancel-text="Нет"
                @confirm="onDelete(item.id)"
              >
                <a-button danger type="link">
                  Удалить
                </a-button>
              </a-popconfirm>
            </template>

          </a-list-item>

        </template>
      </a-list>

    </a-card>
  </div>
</template>
