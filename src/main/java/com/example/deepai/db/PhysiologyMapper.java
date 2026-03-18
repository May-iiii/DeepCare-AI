package com.example.deepai.db;

import com.example.deepai.db.bean.Physiology;
import org.apache.ibatis.annotations.*;

import java.util.List;
import java.util.Map;

/**
 * 生理指标数据访问接口
 */
@Mapper
public interface PhysiologyMapper {

    // 查询所有生理指标记录
    @Select("SELECT * FROM physiology ORDER BY measurementTime DESC")
    List<Physiology> findAll();

    // 根据ID查询生理指标记录
    @Select("SELECT * FROM physiology WHERE recordId = #{recordId}")
    Physiology findById(Integer recordId);

    // 根据用户ID查询生理指标记录
    @Select("SELECT * FROM physiology WHERE userId = #{userId} ORDER BY measurementTime DESC")
    List<Physiology> findByUserId(Integer userId);

    // 根据姓名查询生理指标记录
    @Select("SELECT * FROM physiology WHERE name LIKE CONCAT('%', #{name}, '%') ORDER BY measurementTime DESC")
    List<Physiology> findByName(String name);

    // 添加生理指标记录 - 修改：包含所有字段
    @Insert("INSERT INTO physiology (userId, name, measurementTime, height, weight, bloodPressure, heartRate, bloodSugar, bodyTemperature, oxygenSaturation) " +
            "VALUES (#{userId}, #{name}, #{measurementTime}, #{height}, #{weight}, #{bloodPressure}, #{heartRate}, #{bloodSugar}, #{bodyTemperature}, #{oxygenSaturation})")
    @Options(useGeneratedKeys = true, keyProperty = "recordId")
    int insert(Physiology physiology);

    // 更新生理指标记录 - 修改：包含所有字段
    @Update("UPDATE physiology SET " +
            "userId = #{userId}, " +
            "name = #{name}, " +
            "measurementTime = #{measurementTime}, " +
            "height = #{height}, " +
            "weight = #{weight}, " +
            "bloodPressure = #{bloodPressure}, " +
            "heartRate = #{heartRate}, " +
            "bloodSugar = #{bloodSugar}, " +
            "bodyTemperature = #{bodyTemperature}, " +
            "oxygenSaturation = #{oxygenSaturation} " +
            "WHERE recordId = #{recordId}")
    int update(Physiology physiology);

    // 删除生理指标记录
    @Delete("DELETE FROM physiology WHERE recordId = #{recordId}")
    int delete(Integer recordId);

    // 分页查询生理指标记录
    @Select("SELECT * FROM physiology ORDER BY measurementTime DESC LIMIT #{start}, #{size}")
    List<Physiology> findByPage(@Param("start") Integer start, @Param("size") Integer size);

    // 查询总记录数
    @Select("SELECT COUNT(*) FROM physiology")
    int count();

    // 条件查询（支持搜索）- 修改：增强搜索条件
    @Select("<script>" +
            "SELECT * FROM physiology WHERE 1=1" +
            "<if test='userId != null'> AND userId = #{userId}</if>" +
            "<if test='name != null and name != \"\"'> AND name LIKE CONCAT('%', #{name}, '%')</if>" +
            "<if test='recordId != null'> AND recordId = #{recordId}</if>" +
            "<if test='keyword != null and keyword != \"\"'> " +
            "   AND (name LIKE CONCAT('%', #{keyword}, '%') " +
            "        OR userId LIKE CONCAT('%', #{keyword}, '%') " +
            "        OR recordId LIKE CONCAT('%', #{keyword}, '%'))" +
            "</if>" +
            " ORDER BY measurementTime DESC" +
            "</script>")
    List<Physiology> findByCondition(Map<String, Object> params);

    // 查询条件记录数 - 修改：增强搜索条件
    @Select("<script>" +
            "SELECT COUNT(*) FROM physiology WHERE 1=1" +
            "<if test='userId != null'> AND userId = #{userId}</if>" +
            "<if test='name != null and name != \"\"'> AND name LIKE CONCAT('%', #{name}, '%')</if>" +
            "<if test='recordId != null'> AND recordId = #{recordId}</if>" +
            "<if test='keyword != null and keyword != \"\"'> " +
            "   AND (name LIKE CONCAT('%', #{keyword}, '%') " +
            "        OR userId LIKE CONCAT('%', #{keyword}, '%') " +
            "        OR recordId LIKE CONCAT('%', #{keyword}, '%'))" +
            "</if>" +
            "</script>")
    int countByCondition(Map<String, Object> params);

    // 获取用户最新的生理指标记录
    @Select("SELECT * FROM physiology WHERE userId = #{userId} ORDER BY measurementTime DESC LIMIT 1")
    Physiology findLatestByUserId(Integer userId);

    // 获取用户生理指标历史记录（按时间倒序）
    @Select("SELECT * FROM physiology WHERE userId = #{userId} ORDER BY measurementTime DESC LIMIT #{limit}")
    List<Physiology> findHistoryByUserId(@Param("userId") Integer userId, @Param("limit") Integer limit);

    // 新增：根据多个条件搜索记录
    @Select("<script>" +
            "SELECT * FROM physiology WHERE 1=1" +
            "<if test='keyword != null and keyword != \"\"'> " +
            "   AND (name LIKE CONCAT('%', #{keyword}, '%') " +
            "        OR CAST(userId AS CHAR) LIKE CONCAT('%', #{keyword}, '%') " +
            "        OR CAST(recordId AS CHAR) LIKE CONCAT('%', #{keyword}, '%'))" +
            "</if>" +
            " ORDER BY measurementTime DESC" +
            "</script>")
    List<Physiology> searchByKeyword(@Param("keyword") String keyword);

    // 新增：批量插入生理指标记录
    @Insert("<script>" +
            "INSERT INTO physiology (userId, name, measurementTime, height, weight, bloodPressure, heartRate, bloodSugar, bodyTemperature, oxygenSaturation) VALUES " +
            "<foreach collection='list' item='item' separator=','>" +
            "(#{item.userId}, #{item.name}, #{item.measurementTime}, #{item.height}, #{item.weight}, #{item.bloodPressure}, #{item.heartRate}, #{item.bloodSugar}, #{item.bodyTemperature}, #{item.oxygenSaturation})" +
            "</foreach>" +
            "</script>")
    int batchInsert(@Param("list") List<Physiology> physiologies);

    // 新增：根据时间范围查询记录
    @Select("SELECT * FROM physiology WHERE userId = #{userId} AND measurementTime BETWEEN #{startTime} AND #{endTime} ORDER BY measurementTime DESC")
    List<Physiology> findByTimeRange(@Param("userId") Integer userId, @Param("startTime") String startTime, @Param("endTime") String endTime);

    // 新增：统计用户记录数量
    @Select("SELECT COUNT(*) FROM physiology WHERE userId = #{userId}")
    int countByUserId(Integer userId);
}