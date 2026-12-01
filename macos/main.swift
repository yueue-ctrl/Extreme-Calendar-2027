import Cocoa
import WebKit

final class DesktopWindow: NSWindow {
 override var canBecomeKey: Bool { true }
 override var canBecomeMain: Bool { true }
 private func resizeEdges(_ p: NSPoint) -> (Bool,Bool,Bool,Bool) {
  return (p.x<8,p.x>frame.width-8,p.y<8,p.y>frame.height-8)
 }
 private func resizeWindow(edges: (Bool,Bool,Bool,Bool)) {
  let original=frame,mouse=NSEvent.mouseLocation
  let (left,right,bottom,top)=edges
  while let event=nextEvent(matching:[.leftMouseDragged,.leftMouseUp]) {
   if event.type == .leftMouseUp {break}
   let current=NSEvent.mouseLocation,dx=current.x-mouse.x,dy=current.y-mouse.y
   var rect=original
   if left {rect.size.width=max(minSize.width,original.width-dx);rect.origin.x=original.maxX-rect.width}
   if right {rect.size.width=max(minSize.width,original.width+dx)}
   if bottom {rect.size.height=max(minSize.height,original.height-dy);rect.origin.y=original.maxY-rect.height}
   if top {rect.size.height=max(minSize.height,original.height+dy)}
   setFrame(rect,display:true)
  }
 }
 override func sendEvent(_ event: NSEvent) {
  if event.type == .leftMouseDown {
   let point=event.locationInWindow
   if event.modifierFlags.contains(.option) {performDrag(with:event);return}
   let edges=resizeEdges(point)
   if edges.0 || edges.1 || edges.2 || edges.3 {resizeWindow(edges:edges);return}
   if point.y>frame.height-20 {performDrag(with:event);return}
  }
  super.sendEvent(event)
 }

}

final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
 var window: NSWindow!
 var web: WKWebView!
 var status: NSStatusItem!
 var glass: NSVisualEffectView!
 func applicationDidFinishLaunching(_ notification: Notification) {
  let config = WKWebViewConfiguration()
  config.userContentController.add(self, name: "preferences")
  let saved = UserDefaults.standard.dictionary(forKey: "webPreferences") ?? [:]
  let json = String(data: (try? JSONSerialization.data(withJSONObject: saved)) ?? Data("{}".utf8), encoding: .utf8)!
  let script = """
  window.isNativeApp=true;
  const markNative=()=>{if(document.body){document.body.classList.add('native-app');return true}return false};
  if(!markNative()){const observer=new MutationObserver(()=>{if(markNative())observer.disconnect()});observer.observe(document,{childList:true,subtree:true})}

  try { for(const [k,v] of Object.entries(\(json)))localStorage.setItem(k,v); }catch(e){}
  const originalSet=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){originalSet.call(this,k,v);if(k.startsWith('extreme-calendar.'))window.webkit.messageHandlers.preferences.postMessage({key:k,value:String(v)});};
  """
  config.userContentController.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
  web = WKWebView(frame: .zero, configuration: config)
  web.setValue(false, forKey: "drawsBackground")
  web.navigationDelegate = self
  window = DesktopWindow(contentRect: NSRect(x: 0,y: 0,width: 920,height: 720),styleMask: [.borderless,.resizable,.miniaturizable],backing: .buffered,defer: false)
  window.title = "Life Asterisk"
  window.isOpaque=false; window.backgroundColor = .clear
  window.hasShadow=true; window.isMovableByWindowBackground=true
  window.minSize=NSSize(width: 500,height: 400)
  glass=NSVisualEffectView(frame:window.contentView!.bounds)
  glass.material = .hudWindow; glass.blendingMode = .behindWindow; glass.state = .active
  glass.autoresizingMask=[.width,.height]; glass.wantsLayer=true;glass.layer?.cornerRadius=20;glass.layer?.masksToBounds=true
  window.contentView=glass
  syncAppearance()
  web.frame=NSRect(x:0,y:0,width:glass.bounds.width,height:glass.bounds.height)
  web.autoresizingMask=[.width,.height];glass.addSubview(web)
  window.collectionBehavior=[.canJoinAllSpaces,.stationary,.ignoresCycle]
  window.center(); window.makeKeyAndOrderFront(nil)
  status=NSStatusBar.system.statusItem(withLength:NSStatusItem.variableLength)
  status.length=26
  let menuIcon=NSImage(size:NSSize(width:18,height:18),flipped:false){ rect in
   NSColor.black.setStroke()
   let path=NSBezierPath();path.lineWidth=1.3;path.lineCapStyle = .round
   for i in 0..<6 {
    let angle=Double.pi/4+Double(i)*Double.pi/6
    let dx=7.3*cos(angle),dy=7.3*sin(angle)
    path.move(to:NSPoint(x:9-dx,y:9-dy));path.line(to:NSPoint(x:9+dx,y:9+dy))
   }
   path.stroke();return true
  }
  menuIcon.isTemplate=true
  status.button?.image=menuIcon
  status.button?.imagePosition = .imageOnly
  status.button?.toolTip="Life Asterisk"


  let menu=NSMenu()
  menu.addItem(withTitle:"Show Life Asterisk",action:#selector(show),keyEquivalent:"")
  menu.addItem(withTitle:"Keep on Desktop",action:#selector(desktop(_:)),keyEquivalent:"")
  menu.addItem(withTitle:"Quit Life Asterisk",action:#selector(quit),keyEquivalent:"q")
  for item in menu.items {item.target=self};status.menu=menu
  let mainMenu=NSMenu();let appItem=NSMenuItem();mainMenu.addItem(appItem);appItem.submenu=menu;NSApp.mainMenu=mainMenu
  if let url=Bundle.main.url(forResource:"index",withExtension:"html",subdirectory:"Web") {web.loadFileURL(url,allowingReadAccessTo:url.deletingLastPathComponent())}
  if CommandLine.arguments.contains("--show-menu") {
   DispatchQueue.main.asyncAfter(deadline:.now()+1) {NSApp.activate(ignoringOtherApps:true);self.status.button?.performClick(nil)}
  }
 }
 func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
  syncAppearance()
  webView.evaluateJavaScript("document.body.classList.add('native-app')",completionHandler:nil)
 }
 func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
  guard let data=message.body as? [String:String],let key=data["key"],let value=data["value"],key.hasPrefix("extreme-calendar.") else{return}
  var prefs=UserDefaults.standard.dictionary(forKey:"webPreferences") ?? [:];prefs[key]=value;UserDefaults.standard.set(prefs,forKey:"webPreferences");if key == "extreme-calendar.theme" {syncAppearance()}
 }
 func syncAppearance(){
  let prefs=UserDefaults.standard.dictionary(forKey:"webPreferences") ?? [:]
  let dark=(prefs["extreme-calendar.theme"] as? String)=="dark"
  let appearance=NSAppearance(named:dark ? .darkAqua : .aqua)
  window?.appearance=appearance;web?.appearance=appearance;glass?.appearance=appearance
  status?.menu?.appearance=appearance
  glass?.material = dark ? .hudWindow : .underWindowBackground
 }
 @objc func show(){status.menu?.items.first(where: {$0.action == #selector(desktop(_:))})?.state = .off;window.level = .normal;window.makeKeyAndOrderFront(nil);NSApp.activate(ignoringOtherApps:true)}
 @objc func desktop(_ item:NSMenuItem){item.state = item.state == .on ? .off : .on;window.level = item.state == .on ? NSWindow.Level(rawValue:Int(CGWindowLevelForKey(.desktopWindow))+1) : .normal}
 @objc func quit(){NSApp.terminate(nil)}
}
let app=NSApplication.shared
let delegate=AppDelegate()
app.delegate=delegate
app.setActivationPolicy(.accessory)
app.run()
