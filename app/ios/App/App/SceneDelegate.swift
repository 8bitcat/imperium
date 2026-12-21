import UIKit
import WebKit
import Capacitor

// p3 (imperium-guide): talar om för statistiken (stats8.js läser window.STATS8_KANAL) om appen kör
// från TestFlight eller App Store. Det syns bara i kvittot, som JavaScript inte kommer åt.
class Stats8Brygga: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        let kanal = Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt" ? "testflight" : "appstore"
        let skript = WKUserScript(source: "window.STATS8_KANAL='\(kanal)';", injectionTime: .atDocumentStart, forMainFrameOnly: true)
        webView?.configuration.userContentController.addUserScript(skript)
    }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = Stats8Brygga()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
