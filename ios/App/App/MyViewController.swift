import UIKit
import Capacitor

class MyViewController: CAPBridgeViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        showLaunchScreenBehindPage()
    }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(NativeAppleSignInPlugin())
        print("✅ NativeAppleSignInPlugin registered explicitly via MyViewController")
    }

    /// Puts the launch screen behind the (see-through) page while the app starts. Until the page paints itself,
    /// the launch screen stays visible instead of an empty black web view. Everything goes back to normal afterwards.
    private func showLaunchScreenBehindPage() {
        guard let webView = webView,
              let backdrop = UIStoryboard(name: "LaunchScreen", bundle: nil).instantiateInitialViewController()?.view else { return }
        let pageColor = webView.backgroundColor
        let scrollColor = webView.scrollView.backgroundColor

        backdrop.frame = webView.bounds
        backdrop.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        backdrop.isUserInteractionEnabled = false
        webView.insertSubview(backdrop, at: 0)
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.scrollView.backgroundColor = .clear

        DispatchQueue.main.asyncAfter(deadline: .now() + 8) { [weak webView] in
            backdrop.removeFromSuperview()
            webView?.isOpaque = true
            webView?.backgroundColor = pageColor
            webView?.scrollView.backgroundColor = scrollColor
        }
    }
}
