<template>
  <v-app id="inspire">
    <v-navigation-drawer
    v-model="drawer"
    app
    v-if="!hide"
    >
    <v-list-item>
      <v-list-item-content style="padding:14px;">
        <!-- <v-list-item-title class="text-h6">
          Mr.Henry
        </v-list-item-title> -->
        <v-list-item-subtitle>
          道中で思いついたアイデアを
        </v-list-item-subtitle>
        <v-list-item-subtitle>
          そのままメモってみよう！！
        </v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>

    <v-divider></v-divider>
    <v-divider></v-divider>
    <v-divider></v-divider>
    <v-divider></v-divider>

    <v-list
    nav
    dense
    >
    <!-- :key decides which list item you clicked. it's better to set it as document id -->
    <v-list-item
    v-for="item in items"
    :key="item.id"
    link
    three-line
    style="border-bottom: 1px solid #e9e9e9;"
    @click="changeDoc(item.id)"
    >

    <!-- sidebar list -->
    <v-list-item-content style="padding: 10px;">
      <v-list-item-title style="margin-bottom: -12px;">{{ item.title.replace(/<("[^"]*"|'[^']*'|[^'">])*>/g,'') }}</v-list-item-title>
      <v-list-item-subtitle>{{item.mainDoc.replace(/<("[^"]*"|'[^']*'|[^'">])*>/g,'')}}</v-list-item-subtitle>
    </v-list-item-content>

    <!-- delete btn -->
    <v-list-item-action>
      <v-btn
      icon
      @click.stop="deleteDoc(item.id)"
      >
      <v-icon color="primary lighten-1">mdi-delete</v-icon>
      <!-- <v-icon color="gray lighten-1">mdi-delete-forever</v-icon> -->
    </v-btn>
  </v-list-item-action>


</v-list-item>
</v-list>

<template v-slot:append>
  <div @click="newNote" class="pa-2" style="margin-bottom:;">
    <v-btn block>
      NEW NOTE
    </v-btn>
  </div>
</template>

</v-navigation-drawer>

<v-app-bar app v-if="!hide">
  <v-app-bar-nav-icon @click="drawer=!drawer"></v-app-bar-nav-icon>

  <!-- <v-toolbar-title>頭の中丸見えメモ</v-toolbar-title> -->
  <v-toolbar-title><img style="margin-top:10px;margin-left: -10px;" width="30px" src="favicons/face.png" alt="マイクマスク"></v-toolbar-title>



  <v-spacer></v-spacer>
  <p v-if="saved" style="color: gray; margin: auto;">保存されています!!!</p>
  <p v-else style="color: gray; margin: auto;">保存されていません...</p>

  <div class="topBtn">
  
  <button @click="submit" type="button" name="button" class="button-1" style="color: #00b5ad;" onMouseOut="this.style.color='#00b5ad';" onMouseOver="this.style.color='#fff'">クラウドに保存</button>
  <!-- btn for debug -->
  <button @click="printDocument" type="button" class="button-1" onMouseOut="this.style.color='#00b5ad';" style="color: #00b5ad;" onMouseOver="this.style.color='#fff'">PDFにして保存</button>
  
  </div>
</v-app-bar>

<v-main>
  <!--  -->
  <div id="app" class="print-area">
    <tiptap @updated="savedOrNot" @input="getTitle" v-bind:showByDocId="nowDocId" class="headingTitle" v-bind:submitClicked="submitted" textareaType="heading"/>
    <tiptap @updated="savedOrNot" @input="setMainDoc" v-bind:showByDocId="nowDocId" class="mainDocument" v-bind:submitClicked="submitted" textareaType="mainDoc"/>



  </div>
</v-main>
</v-app>
</template>

<script>
import Tiptap from './components/Tiptap.vue';
import { db } from "./firebase";
import { ref, get, child, set, query, onValue, update, push, onChildAdded, remove, onChildRemoved, orderByChild} from "firebase/database";

const dbRef = ref(db,"name"); //RealtimeDB内の"name"を使う

export default {
  name: "App",
  data: () => ({
    drawer: null,
    submitted: false,
    text: {
      title:"",
      mainDoc:""
    },
    items:[],
    nowDocId:"",
    saved: false,

    hide: false,

    printId:"",
  }),
  components: {
    Tiptap,
  },
  methods:{
    savedOrNot(bool){
      this.saved=bool;
    },
    getData(displayTopDoc){
      const dbref = ref(db)
      // get the data from the person called "name" (it will be userID in future)
      get(dbref,"name").then((snapshot)=>{
        if(snapshot.exists()){

          let sidebarArray=Object.keys(snapshot.val().name).map(function(key){
            return snapshot.val().name[key];
          }).sort(function(a,b){
            return (a.date<b.date)?-1:1;
          })

          console.log("sidebarArray",sidebarArray);
			 this.items = sidebarArray
        }else{
          this.items=[];
          if(displayTopDoc){
            this.nowDocId="";
          }
        }
      })
		.then(()=>{
			if(displayTopDoc){
        if(this.items[0].id){
          this.nowDocId=this.items[0].id
        }else{
          this.nowDocId=""
        }
			}else{

			}
		})
      .catch((err)=>{

      });
    },
    submit(){
      this.submitted = true;
    },
    newNote(){
      //update(ref(db, "name/" + this.nowDocId),this.text);
      if(this.saved==false){
        if(!window.confirm("変更が保存されていません。それでも他のページに行きますか？")){
          return;
        }
      }
      this.nowDocId="";

    },
	 
    //get text from editor and send to realtimeDB(html)
	 
    getTitle(value){
	 	if(this.text.title!=value){
        this.text.title=value;
		}
    },

    //XXX
    //XXX
    //XXX
    //XXX
    //XXX
    //XXX
    //XXX kiken naze ugoku wakaranai
    setMainDoc(value){
      this.text.mainDoc=value;
      if(this.text.title=="<h1></h1>"){
        this.text.title=this.LoadProc(new Date())
      }
      if(this.nowDocId!=""){
        this.text.id=this.nowDocId
        update(ref(db, "name/" + this.nowDocId),this.text)
		  .then((err)=>{
		  
		  })
		  .catch((err)=>{
        alert(err);
		  return;
      });
      }else if(this.nowDocId==""){
        const newPostRef = push(dbRef); //ユニークKEYを生成
        this.text.id=newPostRef._path.pieces_[1];
        set(newPostRef, this.text)
		  .catch((err)=>{
        alert(err);
		  return;
      });    //"chat"にユニークKEYをつけてオブジェクトデータを登録
        this.nowDocId=this.text.id;
      }
      this.getData(false);
      this.submitted = false;
      this.saved=true;
    },
    changeDoc(id){
      if(this.saved==false){
        if(!window.confirm("変更が保存されていません。それでも他のページに行きますか？")){
          return;
        }
      }
      this.nowDocId=id;
      console.log(this.nowDocId);
      this.saved=true;
    },
    deleteDoc(id){
      if(!window.confirm("do you really wanna delete?")){
        return;
      }

      remove(ref(db, "name/" + id))
      .then(()=>{
        this.getData(true);
      })
      .catch((err)=>{
        alert(err)
      });
    },
	 confirmSave(event){
     if(this.saved==false){
       event.returnValue = "編集中のものは保存されませんが、よろしいですか？";
     }
	 },
   printDocument(){
     this.hide = true;
     setTimeout(()=>{
       window.print();
     },500)
// setTimeoutで3000ms後にshowをfalseにする
    setTimeout(() => {
      this.hide = false}
      ,3000
    )

     // window.onafterprint = function(){
     //   setTimeout(function(){
     //     this.hide=false
     //     console.log(this.hide);
     //   },500)
     // }
     //
     // this.printId = setTimeout(function(){
     //   window.print();
     // },500);

   },
   //get time | そういえば保存するときにget timeしてた
   LoadProc(now){
    var Year = now.getFullYear();
    var Month = now.getMonth()+1;
    var Date = now.getDate();
    var Hour = now.getHours();
    var Min = ("00"+now.getMinutes()).slice(-2);
    //var Sec = now.getSeconds();
    return `${Year}/${Month}/${Date}/${Hour}:${Min}`;
  }
 },

  mounted: function(){

		this.getData(true)
		window.addEventListener("beforeunload", this.confirmSave);

  },

  destroyed: function(){
		window.removeEventListener("beforeunload", this.confirmSave);

  }

}
</script>

<style>
#app{
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 620px;
  margin-right: auto;
  margin-left: auto;
  padding-right: 40px;
  padding-left: 40px;
  margin-bottom: 40px;
}

.mainDocument .ProseMirror p {
  font-size: 18px;
  line-height: 36px;
  margin-top: 36px;
  margin-bottom: 36px;
}
.ProseMirror h1 {
  font-size: 32px;
}
.mainDocument h1{
  margin-top: 54px;
  margin-bottom: -18px;
  font-weight: 700;
  line-height: 36px;
  letter-spacing: .04em;
  font-feature-settings: "palt" 1;
}
.mainDocument h2 {
  font-size: 26px;
  margin-top: 54px;
  margin-bottom: -18px;
  font-weight: 700;
  line-height: 36px;
  letter-spacing: .04em;
  font-feature-settings: "palt" 1;
}

/* blockquote */
.ProseMirror blockquote{
  font-size: 16px;
  padding: 25px 36px;
  line-height: 36px;
  margin-top: 36px;
  margin-bottom: 36px;
  background-color: #e4e4e4;
}

.mainDocument .ProseMirror blockquote *{
  margin: 0px;
}

/* title */
.headingTitle{
  font-family: -apple-system,BlinkMacSystemFont,"Helvetica Neue","Segoe UI","Hiragino Kaku Gothic ProN","Hiragino Sans",Arial,Meiryo,sans-serif;
  min-height: 1em;
  margin-top: 72px;
  margin-bottom: 18px;
  /* mincho font-familly */
  /* font-family: "Hiragino Mincho ProN","Hiragino Mincho Pro",HGSMinchoE,"Yu Mincho",YuMincho,"MS PMincho",serif; */
  font-weight: 700;
  line-height: 1.5;
  color: #000;
  letter-spacing: .04em;
  font-feature-settings: "palt" 1;
  pointer-events: auto;
  font-size: 32px;
}


.ProseMirror-focused{
  outline: 0px solid transparent;
}

.topBtn{
  margin-left: 10px;
}

.button-1 {
  display: inline-block;
  padding: 0.4em 1.6em;
  width: 138px;
  margin-left: 8px;
  font-size: 0.8em;
  color: #00b5ad;
  text-decoration: none;
  user-select: none;
  border: 1px #00b5ad solid;
  border-radius: 3px;
  transition: 0.4s ease;
}

.button-1:hover {
  color: #fff;
  background: #00b5ad;
}
/* 
 style="background-color:gray; padding: 7px; color:#fff;" */


  /* style="
  color: white;
  background:gray;
  padding: 7px;
  " */
</style>
