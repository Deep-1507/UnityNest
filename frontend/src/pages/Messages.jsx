import { Inputbox } from "../components/Inputbox";
import { Footer } from "../components/Footer";
import { useEffect, useState } from "react";
import { Button } from "../components/Button";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { InnerAppbar } from "../components/InnerAppbar";
import { Sidebar } from "../components/Sidebar";
import { Users } from "../components/Users";


export const Messages = () => {

    const [users, setUsers] = useState([]);
    const [filter, setFilter] = useState("");
    const [userData, setUsersData] = useState([]);
  
    const token = localStorage.getItem("token");
  
    useEffect(() => {
      axios
        .get("http://localhost:3000/api/v1/user/details", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
  
        .then((response) => {
          console.log("Response data: ", response.data);
          setUsersData(response.data.user);
        });
    }, []);
  
    useEffect(() => {
    if (userData.positionseniorityindex !== undefined) {
      axios
        .get("http://localhost:3000/api/v1/user/bulk-for-messaging", {
          params: {
            filter: filter,
            userid:userData._id
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((response) => {
          setUsers(response.data.user);
        });
    }
  }, [filter, userData.positionseniorityindex]);
    

    return (
        <div>
            <InnerAppbar />

            <div className="flex w-full">
                <div className="w-1/5">

                    <Sidebar />
                </div>
                <div className="w-4/5 justify-between overflow-auto h-192">
                   <div>
                        <div className="text-center pt-10 text-3xl font-semibold">Messaging Section</div>
                  
                        <div>
                          <Inputbox
                            label={"Search the subordinate"}
                            placeholder={"Enter firstname or lastname"}
                            onChange={(e) => {
                              setFilter(e.target.value);
                            }}
                          />
                        </div>
                  
                        <div className="pt-8">
                          {users.map((user) => (
                            <User user={user} />
                          ))}
                        </div>
                      </div>
                </div>

            </div>
            <Footer />

        </div>
    );
};


function User({ user }) {
    const navigate = useNavigate();

    const [userData, setUsersData] = useState([]);
  
    const token = localStorage.getItem("token");
  
    useEffect(() => {
      axios
        .get("http://localhost:3000/api/v1/user/details", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
  
        .then((response) => {
          console.log("Response data: ", response.data);
          setUsersData(response.data.user);
        });
    }, []);
  
    return (
      <div className="flex justify-between border-4 p-4 hover:border-customGreen">
        <div className="flex">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-full bg-customGreen flex items-center justify-center">
              {user.firstName[0]}
            </div>
          </div>
  
          <div className="ps-8">
            <div>Id: {user._id}</div>
            <div>
              Name: {user.firstName} {user.lastName}
            </div>
            <div>Post: {user.position}</div>
            <div>Position Seniority: {user.positionseniorityindex}</div>
          </div>
        </div>
        <div className="flex items-center">
          <Button
            label={"Message"}
            onClick={() => {
                const name = encodeURIComponent(`${user.firstName} ${user.lastName}`);
                navigate(
                  `/chat?senderId=${userData._id}&receiverId=${user._id}&name=${name}`
                );
              }}
          />
        </div>
      </div>
    );
  }
  