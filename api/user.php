<?php

header("Content-Type: application/json");
require '../vendor/autoload.php';

use BuildQL\Database\Query\DB;
use BuildQL\Database\Query\Exception\BuilderException;

function response($status, $data = null, $message = null, $http_code = 200){
    http_response_code($http_code);
    $response = [
        "status" => $status
    ];

    if ($data) $response["data"] = $data;
    if ($message) $response["message"] = $message;

    echo json_encode($response);
}

try {
    // boot the database connection
    DB::boot();

    if ($_SERVER['REQUEST_METHOD'] === "GET")
    {
        $search = $_GET['search'] ?? "";
        $filterBy = $_GET['filter_by'] ?? "";
        $userID = $_GET['user_id'] ?? "";

        $query = DB::table("users:u")->join("positions:p", "u.position", "p.id")
                ->select(["u.id", "u.name", "u.email", "u.status", 'p.position', "p.id:position_id"]);

        if ($search !== ""){
            $query->where("u.name", "like", "%$search%")
                ->orWhere("u.email", "like", "%$search%")
                ->orWhere("u.status", "like", "%$search%")
                ->orWhere("p.position", "like", "%$search%");
        }

        if ($filterBy !== ""){
            $query->orderBy($filterBy, "ASC");
        }
        else{
            $query->orderBy("u.id", "ASC");
        }

        if ($userID !== ""){
            $query->where("u.id", $userID);
        }

        $users = $query->get();
        
        response(status: true, data: [
            "total" => count($users),
            "users" => $users
        ]);
    }

    elseif ($_SERVER['REQUEST_METHOD'] === "POST")
    {
        $data = json_decode(file_get_contents("php://input"), true);
        $name = $data['name'] ?? "";
        $email = $data['email'] ?? "";
        $position = $data['position'] ?? "";
        $status = $data['status'] ?? "";

        if (in_array("", [$name, $email, $position, $status])){
            response(status: false, message: "Missing credentials or parameters", http_code: 422);
            exit;
        }
        elseif (!in_array(strtolower($status), ["active", "inactive"])){
            response(status: false, message: "Invalid status", http_code: 422);
            exit;
        }

        // check is email unique or not
        if (DB::table("users")->where("email", $email)->count() == 1){
            response(status: false, message: "Email already exists", http_code: 409);
            exit;
        }
        // check is position exists or not
        elseif (!(DB::table("positions")->where("id", $position)->count() > 0)){
            response(status: false, message: "Position field is invalid", http_code: 422);
            exit;
        }

        DB::table("users")->insert([
            "name" => $name,
            "email" => $email,
            "position" => $position,
            "status" => $status
        ]);

        response(status: true, message: "User added");
    }

    elseif ($_SERVER['REQUEST_METHOD'] === "PUT" || $_SERVER['REQUEST_METHOD'] === "PATCH")
    {
        $data = json_decode(file_get_contents("php://input"), true);
        $name = $data['name'] ?? "";
        $email = $data['email'] ?? "";
        $position = $data['position'] ?? "";
        $status = $data['status'] ?? "";
        $id = $_GET['update_id'] ?? "";

        if (in_array("", [$name, $email, $position, $status, $id])){
            response(status: false, message: "Missing credentials or parameters", http_code: 422);
            exit;
        }
        elseif (!in_array(strtolower($status), ["active", "inactive"])){
            response(status: false, message: "Invalid status", http_code: 422);
            exit;
        }

        $user = DB::table("users")->where("id", $id);

        if (!$user->first()){
            response(status: false, message: "User not exists", http_code: 404);
            exit;
        }
        // first check is position exists or not
        elseif (DB::table("users")->where("email", $email)->where("id", "!=", $id)->count() == 1){
            response(status: false, message: "Email already exists", http_code: 409);
            exit;
        }
        // check is position exists or not
        elseif (!(DB::table("positions")->where("id", $position)->count() > 0)){
            response(status: false, message: "Position field is invalid", http_code: 422);
            exit;
        }

        $user->update([
            "name" => $name,
            "email" => $email,
            "position" => $position,
            "status" => $status
        ]);

        response(status: true, message: "User updated");
    }

    elseif ($_SERVER['REQUEST_METHOD'] === "DELETE")
    {
        $id = $_GET['delete_id'] ?? "";

        if ($id == ""){
            response(status: false, message: "Missing credentials or parameters", http_code: 422);
            exit;
        }

        $user = DB::table("users")->where("id", $id);

        if (!$user->first()){
            response(status: false, message: "User not exists", http_code: 404);
            exit;
        }

        $user->delete();

        response(status: true, message: "User deleted");
    }

    else {
        response(status: false, message: "Method '{$_SERVER['REQUEST_METHOD']}' not allowed", http_code: 405);
    }

} catch (BuilderException $e){
    response(status: false, message: $e->getErrorMessage(), http_code: 500);
}

exit;




?>