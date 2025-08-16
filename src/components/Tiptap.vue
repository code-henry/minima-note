<template>
  <editor-content :editor="editor" />
</template>

<script>
import { Editor, EditorContent } from '@tiptap/vue-2'
import Document from '@tiptap/extension-document'
import Placeholder from '@tiptap/extension-placeholder'
import StarterKit from '@tiptap/starter-kit'
import { db } from "../firebase";
import { ref, get, child, set, onValue, update, push, onChildAdded, remove, onChildRemoved } from "firebase/database";

var CustomDocument = Document.extend({
  // content: "heading block*" if you do like this, you get both heading and mainDoc block
  content: "block*",
})

export default {
  components: {
    EditorContent,
  },

  data() {
    var contents = "";
    if (this.textareaType == "heading") {
      CustomDocument.content = "heading";
      // contents = "<h1>Buenos Dias, Amigo</h1>";
      contents = "<h1></h1>";
    } else if (this.textareaType == "mainDoc") {
      CustomDocument.content = "block*";
      // contents = "<p>まだドキュメントを作成していないのですか？今すぐ作成してみましょう！左のバーを開いてNEWを押せば、新しく始めることができます！</p><p>既に記事を作成したのに表示されない場合：ネット回線が遅い可能性があります。よりはやいネットワーク環境を探すことをおすすめします。</p>"
      contents = "<p></p>"
    }
    return {
      editor: null,
      defaultContents: contents,
      autoSaveVar: 1,
      hello: "",
    }
  },
  methods: {

  },
  mounted() {
    this.editor = new Editor({
      extensions: [
        CustomDocument,
        StarterKit.configure({
          document: false,
        }),
        Placeholder.configure({
          placeholder: ({ node }) => {
            if (node.type.name === "heading") {
              return "new document"
            }
            return ""
          },
        }),
      ],
      // content: this.value,
      content: `${this.defaultContents}`,

      onUpdate: () => {
        // HTML
        // this.$emit('input', this.editor.getHTML());

        //console.log(this.editor.getHTML());

        // backspace prohibitation in heading(title)
        if (this.editor.getHTML() == "<p></p>" && this.textareaType == "heading") {
          this.editor.commands.setContent('<h1></h1>');
        }

        //saved or not
        this.$emit("updated", false);

        this.autoSaveVar = 0;
        clearTimeout(this.hello);
        this.hello = setTimeout(() => {
          this.$emit('input', this.editor.getHTML());
        }, 5000);




        // JSON
        // this.$emit('input', this.editor.getJSON())
      },
    })
  },

  props: {
    value: {
      type: String,
      default: '',
    },
    submitClicked: {
      type: Boolean,
      default: false,
    },
    textareaType: {
      type: String,
      default: '',
    },
    showByDocId: {
      type: String,
      default: "",
    },
    //autoUpdate:{
    //	type: String,
    //	default:"",
    //},
  },
  watch: {
    value(value) {
      // HTML
      const isSame = this.editor.getHTML() === value

      // JSON
      // const isSame = JSON.stringify(this.editor.getJSON()) === JSON.stringify(value)
      if (isSame) {
        return
      }

      this.editor.commands.setContent(value, false)
    },
    submitClicked(value) {
      if (value) {
        this.$emit('input', this.editor.getHTML());
      }
    },


    // change document by button TODO WARNING
    // change document by button TODO WARNING
    // change document by button TODO WARNING
    // change document by button TODO WARNING
    // change document by button TODO WARNING
    showByDocId(id) {
      const dbref = ref(db)
      // get the data from the person called "name" (it will be userID in future)
      if (id == "") {
        if (this.textareaType == "heading") {
          this.editor.commands.setContent("<h1></h1>");
          this.$emit("updated", false);
        } else if (this.textareaType == "mainDoc") {
          this.editor.commands.setContent("<p></p>");
          this.$emit("updated", false);
        }
      } else {
        get(child(dbref, "name/" + id)).then((snapshot) => {
          if (snapshot.val()) {
            console.log(snapshot.val());

            if (this.textareaType == "heading") {
              this.editor.commands.setContent(snapshot.val().title);
            } else if (this.textareaType == "mainDoc") {
              this.editor.commands.setContent(snapshot.val().mainDoc);
            }
          }
        })
          .catch((err) => {
            console.log(err);
          });
      }
    }
  },

  beforeUnmount() {
    this.editor.destroy();
  },

  destroyed: function () {

  }
}
</script>

<style lang="scss">
/* Basic editor styles */
// .ProseMirror {
// > * + * {
//   margin-top: 0.75em;
// }
// }

/* Placeholder (at the top) */
/*.ProseMirror p.is-editor-empty:first-child::before {
content: attr(data-placeholder);
float: left;
color: #ced4da;
pointer-events: none;
height: 0;
}*/

/* Placeholder (on every new line) */
.ProseMirror .is-empty::before {
  content: attr(data-placeholder);
  float: left;
  color: #ced4da;
  pointer-events: none;
  height: 0;
}
</style>
