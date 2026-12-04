
package br.com.komorebi.controler;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class LoginController {

    @GetMapping({"/login", "/login-cliente"})
    public String login() {
        return "login_cliente";
    }
}
