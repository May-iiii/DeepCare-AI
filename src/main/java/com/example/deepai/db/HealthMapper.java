package com.example.deepai.db;

import com.example.deepai.db.bean.Health;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface HealthMapper {

    /**
     * 查询所有健康档案
     */
    @Select("SELECT * FROM health ORDER BY record_id")
    List<Health> selectAllHealths();

    /**
     * 根据ID查询健康档案
     */
    @Select("SELECT * FROM health WHERE record_id = #{recordId}")
    Health selectHealthById(int recordId);

    /**
     * 根据用户ID查询健康档案
     */
    @Select("SELECT * FROM health WHERE user_id = #{userId}")
    Health selectHealthByUserId(int userId);

    /**
     * 根据姓名模糊查询
     */
    @Select("SELECT * FROM health WHERE name LIKE CONCAT('%', #{name}, '%')")
    List<Health> selectHealthsByName(String name);

    /**
     * 智能搜索（支持ID和姓名）
     */
    @Select("SELECT * FROM health WHERE " +
            "CAST(record_id AS CHAR) LIKE CONCAT('%', #{keyword}, '%') " +
            "OR name LIKE CONCAT('%', #{keyword}, '%') " +
            "OR CAST(user_id AS CHAR) LIKE CONCAT('%', #{keyword}, '%') " +
            "ORDER BY record_id DESC")
    List<Health> selectHealthsByKeyword(String keyword);

    /**
     * 添加健康档案
     */
    @Insert("INSERT INTO health (name, user_id, birth_date, blood_type, chronic_disease, allergy_history, genetic_risk) " +
            "VALUES (#{name}, #{user_id}, #{birth_date}, #{blood_type}, #{chronic_disease}, #{allergy_history}, #{genetic_risk})")
    @Options(useGeneratedKeys = true, keyProperty = "record_id")
    int insertHealth(Health health);

    /**
     * 更新健康档案
     */
    @Update("UPDATE health SET name = #{name}, user_id = #{user_id}, birth_date = #{birth_date}, " +
            "blood_type = #{blood_type}, chronic_disease = #{chronic_disease}, " +
            "allergy_history = #{allergy_history}, genetic_risk = #{genetic_risk} " +
            "WHERE record_id = #{record_id}")
    int updateHealth(Health health);

    /**
     * 删除健康档案
     */
    @Delete("DELETE FROM health WHERE record_id = #{recordId}")
    int deleteHealth(int recordId);

    /**
     * 统计总数
     */
    @Select("SELECT COUNT(*) FROM health")
    int countHealths();

    /**
     * 分页查询
     */
    @Select("SELECT * FROM health ORDER BY record_id DESC LIMIT #{size} OFFSET #{offset}")
    List<Health> selectHealthsByPage(@Param("offset") int offset, @Param("size") int size);
}
