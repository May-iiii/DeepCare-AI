package com.example.deepai.controller;

import com.example.deepai.db.UserService;
import com.example.deepai.db.bean.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * 用户表查询的http访问类
 */
//@RestController=@Controller+@ResponseBody,用来写返回json的接口
@RestController
public class UserCon {
    @Autowired  //自动注入依赖对象，相当于不用自己new出来，内部自动new实例化出来
    private UserService userService;

    //http://localhost:8080/getUser/你的id
    @GetMapping("/getUser/{id}")
    //根据id号获取某个用户表信息
    public User getUser(@PathVariable int id) {
        return userService.getUser(id);
    }

    //http://localhost:8080/getAllUsers
    @GetMapping("/getAllUsers")
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    //http://localhost:8080/getUserName/lisi
    //根据用户名来查询用户的信息
    @GetMapping("/getUserName/{username}")
    //根据ID号获取某个用户表信息
    public User getUserName(@PathVariable String username) {
        User user = userService.getUserName(username);
        user.password = null;
        return user;
    }

    //注册
    @PostMapping("/insertUser")
    public int insertUser(@RequestBody User user) {
        System.out.println("注册操作："+user.toString());
        //补时间在实体类里面
        user.setRegistrationTime(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        //补登录时间在实体类里面
        user.setLastLoginTime("未登录");
        System.out.println("补全注册："+user.toString());
        //入库 id自增，user里id为null
        int rows = userService.insertUser(user);
        System.out.println("注册操作码"+rows);
        return rows;
    }

    //登录函数
    @PostMapping("/loginUser")
    public ResponseEntity<?> login(@RequestBody User user) {
        System.out.println("调用登录操作");
        try{
            //先从数据库里面获取该账号的全部信息
            User db_user=userService.getUserByName(user.getUsername());
            //判断db_user数据库返回的账号对象不为空且里面的密码和用户输入的密码一致
            if(db_user!=null && db_user.getPassword().equals(user.getPassword())){
                System.out.println("登录成功");
                return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(true);
            }else {
                System.out.println("登录失败");
                return ResponseEntity.status(401).contentType(MediaType.APPLICATION_JSON).body(false);
            }
        }catch (Exception e){
            e.printStackTrace();
        }
        return ResponseEntity.status(500).contentType(MediaType.APPLICATION_JSON).body(false);
    }
}
