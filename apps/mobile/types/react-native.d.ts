declare module "react-native" {
  import { Component } from "react";
  
  export interface ViewComponent extends Component<any, any, any> {}
  export interface TextComponent extends Component<any, any, any> {}
  export interface ImageComponent extends Component<any, any, any> {}
  export interface ScrollViewComponent extends Component<any, any, any> {}
  
  export class View extends Component<any, any, any> {}
  export class Text extends Component<any, any, any> {}
  export class Image extends Component<any, any, any> {}
  export class ScrollView extends Component<any, any, any> {}
  export class TextInput extends Component<any, any, any> {}
  export class TouchableOpacity extends Component<any, any, any> {}
  export class FlatList extends Component<any, any, any> {}
  export class SafeAreaView extends Component<any, any, any> {}
  export class Modal extends Component<any, any, any> {}
  export class Pressable extends Component<any, any, any> {}
  export class ActivityIndicator extends Component<any, any, any> {}
  export class Alert extends Component<any, any, any> {}
} 